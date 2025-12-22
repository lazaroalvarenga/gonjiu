import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, LoadingBar, EmptyState, Card } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useInvoices } from '../../hooks/useInvoices';
import { useCompany } from '../../hooks/useCompany';
import { InvoiceStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

export default function InvoicesScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'open' | 'paid'>('all');
  const [refreshing, setRefreshing] = useState(false);
  const {
    invoices,
    loading: invoicesLoading,
    error: invoicesError,
    refetch,
  } = useInvoices();

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };
  const { company, loading: companyLoading } = useCompany();

  const pixKey = company?.pix_key || null;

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
        return '#10B981'; // Green
      case 'overdue':
        return '#EF4444'; // Red
      case 'open':
        return '#F59E0B'; // Orange
      default:
        return '#6B7280'; // Gray
    }
  };

  const getStatusText = (status: InvoiceStatus) => {
    switch (status) {
      case 'paid':
        return 'Paga';
      case 'overdue':
        return 'Vencida';
      case 'open':
        return 'Pendente';
      default:
        return status;
    }
  };

  const handleCopyPix = async () => {
    if (!pixKey) {
      Alert.alert('Erro', 'Chave PIX não disponível');
      return;
    }
    try {
      await Clipboard.setStringAsync(pixKey);
      Alert.alert('Sucesso', 'Chave PIX copiada para a área de transferência!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível copiar a chave PIX');
    }
  };

  const filteredInvoices = useMemo(() => {
    const filtered = invoices.filter((invoice) => {
      if (filter === 'all') return true;
      if (filter === 'open')
        return invoice.status === 'open' || invoice.status === 'overdue';
      if (filter === 'paid') return invoice.status === 'paid';
      return true;
    });

    // Sort: overdue first, then by due_date (oldest first)
    return filtered.sort((a, b) => {
      if (a.status === 'overdue' && b.status !== 'overdue') return -1;
      if (a.status !== 'overdue' && b.status === 'overdue') return 1;
      if (a.status === 'overdue' && b.status === 'overdue') {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      return new Date(b.due_date).getTime() - new Date(a.due_date).getTime();
    });
  }, [invoices, filter]);

  // Group overdue invoices
  const overdueInvoices = useMemo(() => {
    return invoices.filter((inv) => inv.status === 'overdue');
  }, [invoices]);

  const totalOverdue = useMemo(() => {
    return overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  }, [overdueInvoices]);

  // Calculate days overdue
  const getDaysOverdue = (dueDate: string): number => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = now.getTime() - due.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  // Check if invoice was paid recently (within 24 hours)
  const isPaidRecently = (paidAt: string | null): boolean => {
    if (!paidAt) return false;
    const paid = new Date(paidAt);
    const now = new Date();
    const diffHours = (now.getTime() - paid.getTime()) / (1000 * 60 * 60);
    return diffHours < 24;
  };

  const loading = invoicesLoading || companyLoading;

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Faturas"
          showBackButton
          onBackPress={() => router.back()}
          showAvatar
          avatarProps={{
            src: avatarUrl || undefined,
            name: user?.full_name || user?.email || '',
          }}
        />
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
          <Text style={styles.loadingText}>Carregando faturas...</Text>
        </View>
      </Screen>
    );
  }

  if (invoicesError && invoices.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Faturas"
          showBackButton
          onBackPress={() => router.back()}
          showAvatar
          avatarProps={{
            src: avatarUrl || undefined,
            name: user?.full_name || user?.email || '',
          }}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar faturas"
            description={invoicesError}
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
        showBackButton
        onBackPress={() => router.back()}
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* PIX Key Section */}
        {pixKey && (
          <View style={styles.pixSection}>
            <View style={styles.pixHeader}>
              <Ionicons name="qr-code-outline" size={24} color="#000000" />
              <Text style={styles.pixTitle}>Chave PIX</Text>
            </View>
            <View style={styles.pixContent}>
              <Text style={styles.pixKey}>{pixKey}</Text>
              <TouchableOpacity
                style={styles.copyButton}
                onPress={handleCopyPix}
              >
                <Ionicons name="copy-outline" size={20} color="#6366F1" />
                <Text style={styles.copyButtonText}>Copiar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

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

        {/* Overdue Summary */}
        {overdueInvoices.length > 0 && (
          <Card style={styles.overdueSummaryCard}>
            <View style={styles.overdueSummaryHeader}>
              <Ionicons name="alert-circle" size={24} color="#EF4444" />
              <View style={styles.overdueSummaryInfo}>
                <Text style={styles.overdueSummaryTitle}>
                  {overdueInvoices.length} Fatura(s) Vencida(s)
                </Text>
                <Text style={styles.overdueSummaryAmount}>
                  Total: {formatCurrency(totalOverdue)}
                </Text>
              </View>
            </View>
            <Text style={styles.overdueSummaryDescription}>
              Regularize suas faturas para continuar treinando normalmente.
            </Text>
          </Card>
        )}

        {/* Invoices List */}
        <View style={styles.invoicesList}>
          {filteredInvoices.length === 0 ? (
            <EmptyState
              icon={
                <Ionicons name="receipt-outline" size={48} color="#9CA3AF" />
              }
              title="Nenhuma fatura encontrada"
              description={
                filter === 'all'
                  ? 'Você ainda não possui faturas.'
                  : `Nenhuma fatura ${filter === 'open' ? 'pendente' : 'paga'} encontrada.`
              }
            />
          ) : (
            filteredInvoices.map((invoice) => (
              <TouchableOpacity
                key={invoice.id}
                style={styles.invoiceCard}
                onPress={() =>
                  router.push(`/(student)/invoices/${invoice.id}` as any)
                }
              >
                <View style={styles.invoiceHeader}>
                  <View>
                    <Text style={styles.invoiceAmount}>
                      {formatCurrency(invoice.amount)}
                    </Text>
                    <Text style={styles.invoiceDate}>
                      Vencimento: {formatDate(invoice.due_date)}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(invoice.status) },
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {getStatusText(invoice.status)}
                    </Text>
                  </View>
                </View>

                {invoice.status === 'paid' && invoice.paid_at && (
                  <Text style={styles.paidDate}>
                    Paga em {formatDate(invoice.paid_at)}
                  </Text>
                )}

                {invoice.status === 'overdue' && (
                  <View style={styles.overdueWarning}>
                    <Ionicons
                      name="warning-outline"
                      size={16}
                      color="#EF4444"
                    />
                    <Text style={styles.overdueText}>
                      {(() => {
                        const days = getDaysOverdue(invoice.due_date);
                        if (days === 1) return 'Vencida há 1 dia';
                        if (days > 7)
                          return `Vencida há ${days} dias - Urgente!`;
                        return `Vencida há ${days} dias`;
                      })()}
                    </Text>
                  </View>
                )}

                {invoice.status === 'paid' &&
                  isPaidRecently(invoice.paid_at || null) && (
                    <View style={styles.recentlyPaidBadge}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color="#10B981"
                      />
                      <Text style={styles.recentlyPaidText}>
                        Paga recentemente
                      </Text>
                    </View>
                  )}
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    gap: 24,
  },
  pixSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  pixHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  pixTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  pixContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pixKey: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#000000',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  invoicesList: {
    gap: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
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
    backgroundColor: '#000000',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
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
  invoiceAmount: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  invoiceDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  paidDate: {
    fontSize: 12,
    color: '#10B981',
    marginTop: 4,
  },
  overdueWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
  overdueSummaryCard: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
    borderWidth: 2,
    marginBottom: 16,
  },
  overdueSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  overdueSummaryInfo: {
    flex: 1,
  },
  overdueSummaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#991B1B',
    marginBottom: 4,
  },
  overdueSummaryAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#EF4444',
  },
  overdueSummaryDescription: {
    fontSize: 14,
    color: '#991B1B',
    marginTop: 8,
  },
  recentlyPaidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  recentlyPaidText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#065F46',
  },
});
