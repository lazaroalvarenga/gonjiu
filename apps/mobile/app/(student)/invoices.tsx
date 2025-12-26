import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, LoadingBar, EmptyState, Card } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useInvoices } from '../../hooks/useInvoices';
import { useStudentHome } from '../../hooks/useStudentHome';
import { InvoiceStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

export default function InvoicesScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const {
    invoices,
    loading: invoicesLoading,
    error: invoicesError,
    refetch,
  } = useInvoices();
  const { subscription, loading: subscriptionLoading } = useStudentHome();

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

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
        return 'Pendente';
      default:
        return status;
    }
  };

  // Calculate summary status
  const summaryStatus = useMemo(() => {
    const overdue = invoices.filter((inv) => inv.status === 'overdue').length;
    const pending = invoices.filter((inv) => inv.status === 'open').length;
    const paid = invoices.filter((inv) => inv.status === 'paid').length;

    if (overdue > 0) {
      return {
        type: 'overdue' as const,
        text: 'Atrasado',
        color: '#EF4444',
        count: overdue,
      };
    }
    if (pending > 0) {
      return {
        type: 'pending' as const,
        text: 'Pendente',
        color: '#F59E0B',
        count: pending,
      };
    }
    return {
      type: 'paid' as const,
      text: 'Em dia',
      color: '#10B981',
      count: paid,
    };
  }, [invoices]);

  // Sort invoices: overdue first, then pending, then paid (newest first)
  const sortedInvoices = useMemo(() => {
    return [...invoices].sort((a, b) => {
      // Priority: overdue > open > paid
      const statusOrder = { overdue: 0, open: 1, paid: 2 };
      const aOrder = statusOrder[a.status] ?? 3;
      const bOrder = statusOrder[b.status] ?? 3;

      if (aOrder !== bOrder) {
        return aOrder - bOrder;
      }

      // Within same status, sort by due_date (oldest first for overdue/open, newest first for paid)
      if (a.status === 'paid') {
        return new Date(b.due_date).getTime() - new Date(a.due_date).getTime();
      }
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    });
  }, [invoices]);

  const loading = invoicesLoading || subscriptionLoading;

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
            title="Erro ao carregar"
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
        {/* Current Plan Name */}
        {subscription && (
          <View style={styles.planSection}>
            <Text style={styles.planName}>
              {subscription.prices?.products?.name || 'Plano'}
            </Text>
          </View>
        )}

        {/* Summary Status - At the top */}
        <View style={styles.summarySection}>
          <Card style={styles.summaryCard}>
            <View style={styles.summaryContent}>
              <View
                style={[
                  styles.summaryIndicator,
                  { backgroundColor: summaryStatus.color },
                ]}
              />
              <View style={styles.summaryText}>
                <Text style={styles.summaryLabel}>Status</Text>
                <Text style={styles.summaryValue}>{summaryStatus.text}</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Invoices List */}
        {sortedInvoices.length === 0 ? (
          <View style={styles.emptySection}>
            <EmptyState
              icon={
                <Ionicons name="receipt-outline" size={48} color="#9CA3AF" />
              }
              title="Nenhuma fatura"
              description="As faturas aparecerão aqui quando forem geradas. Você receberá uma fatura para cada período de sua assinatura."
            />
          </View>
        ) : (
          <View style={styles.invoicesSection}>
            {sortedInvoices.map((invoice) => {
              const isPriority =
                invoice.status === 'overdue' || invoice.status === 'open';

              return (
                <TouchableOpacity
                  key={invoice.id}
                  style={[
                    styles.invoiceCard,
                    isPriority && styles.invoiceCardPriority,
                  ]}
                  onPress={() =>
                    router.push(`/(student)/invoices/${invoice.id}` as any)
                  }
                  activeOpacity={0.7}
                >
                  <View style={styles.invoiceHeader}>
                    <View style={styles.invoiceInfo}>
                      <Text style={styles.invoiceAmount}>
                        {formatCurrency(invoice.amount)}
                      </Text>
                      <Text style={styles.invoiceDate}>
                        Vence em {formatDate(invoice.due_date)}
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
                </TouchableOpacity>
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
  },
  scrollContent: {
    padding: 24,
    gap: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  planSection: {
    marginBottom: 8,
  },
  planName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  summarySection: {
    marginBottom: 8,
  },
  summaryCard: {
    padding: 16,
  },
  summaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  summaryText: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  emptySection: {
    marginTop: 24,
  },
  invoicesSection: {
    gap: 12,
  },
  invoiceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  invoiceCardPriority: {
    borderWidth: 2,
    borderColor: '#F59E0B',
    backgroundColor: '#FFFBEB',
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  invoiceInfo: {
    flex: 1,
  },
  invoiceAmount: {
    fontSize: 18,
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
});
