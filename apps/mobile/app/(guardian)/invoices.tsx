import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, LoadingBar, EmptyState, Card } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useGuardianInvoices } from '../../hooks/useGuardianInvoices';
import { useStudentContext } from '../../contexts/StudentContext';
import { useGuardianStudentHome } from '../../hooks/useGuardianStudentHome';
import { InvoiceStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

export default function GuardianInvoicesScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();
  const {
    invoices,
    loading: invoicesLoading,
    error: invoicesError,
    refetch,
  } = useGuardianInvoices();
  const { subscription, loading: subscriptionLoading } =
    useGuardianStudentHome();

  // Redirect if no student selected
  useEffect(() => {
    if (!selectedStudent) {
      router.replace('/(guardian)/select-student');
    }
  }, [selectedStudent, router]);

  if (!selectedStudent) {
    return null;
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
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

  // Calculate overall payment status
  const paymentStatus = useMemo(() => {
    const overdue = invoices.filter((inv) => inv.status === 'overdue').length;
    const pending = invoices.filter((inv) => inv.status === 'open').length;

    if (overdue > 0) {
      return {
        text: 'Atrasado',
        color: '#EF4444',
        urgent: true,
      };
    }
    if (pending > 0) {
      return {
        text: 'Pendente',
        color: '#F59E0B',
        urgent: false,
      };
    }
    return {
      text: 'Em dia',
      color: '#10B981',
      urgent: false,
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
          title={`Faturas - ${selectedStudent.full_name}`}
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

  if (invoicesError && invoices.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Faturas - ${selectedStudent.full_name}`}
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar faturas"
            description={invoicesError}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title={`Faturas - ${selectedStudent.full_name}`}
        showBackButton
        onBackPress={() => router.back()}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Current Plan */}
        {subscription && (
          <Card padding="medium" style={styles.planCard}>
            <Text style={styles.planLabel}>Plano atual</Text>
            <Text style={styles.planName}>
              {subscription.prices?.products?.name || 'Plano'}
            </Text>
            {subscription.prices?.amount && (
              <Text style={styles.planAmount}>
                {formatCurrency(subscription.prices.amount)}/mês
              </Text>
            )}
          </Card>
        )}

        {/* Overall Payment Status - Status-first presentation */}
        <Card
          padding="medium"
          style={[
            styles.statusCard,
            paymentStatus.urgent && styles.statusCardUrgent,
          ]}
        >
          <View style={styles.statusHeader}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: paymentStatus.color },
              ]}
            />
            <Text style={styles.statusText}>{paymentStatus.text}</Text>
          </View>
          <Text style={styles.statusDescription}>
            {paymentStatus.urgent
              ? 'Há faturas vencidas que precisam ser regularizadas.'
              : paymentStatus.text === 'Pendente'
                ? 'Há faturas pendentes de pagamento.'
                : 'Todas as faturas estão em dia.'}
          </Text>
        </Card>

        {/* Invoices List */}
        {sortedInvoices.length === 0 ? (
          <Card padding="large" style={styles.emptyCard}>
            <EmptyState
              icon={
                <Ionicons name="receipt-outline" size={48} color="#9CA3AF" />
              }
              title="Nenhuma fatura"
              description="As faturas aparecerão aqui quando forem geradas."
            />
          </Card>
        ) : (
          <View style={styles.invoicesContainer}>
            <Text style={styles.sectionTitle}>Faturas</Text>
            <View style={styles.invoicesList}>
              {sortedInvoices.map((invoice) => {
                const isOverdue = invoice.status === 'overdue';
                const isUrgent = isOverdue;

                return (
                  <TouchableOpacity
                    key={invoice.id}
                    style={[
                      styles.invoiceCard,
                      isUrgent && styles.invoiceCardUrgent,
                    ]}
                    onPress={() =>
                      router.push(`/(guardian)/invoices/${invoice.id}` as any)
                    }
                  >
                    <View style={styles.invoiceHeader}>
                      <View style={styles.invoiceInfo}>
                        <Text style={styles.invoiceAmount}>
                          {formatCurrency(invoice.amount)}
                        </Text>
                        <Text style={styles.invoiceDueDate}>
                          Vencimento: {formatDate(invoice.due_date)}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          {
                            backgroundColor:
                              getStatusColor(invoice.status) + '20',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            { color: getStatusColor(invoice.status) },
                          ]}
                        >
                          {getStatusText(invoice.status)}
                        </Text>
                      </View>
                    </View>
                    {isOverdue && (
                      <View style={styles.overdueInfo}>
                        <Ionicons
                          name="alert-circle"
                          size={16}
                          color="#EF4444"
                        />
                        <Text style={styles.overdueText}>
                          {Math.floor(
                            (Date.now() -
                              new Date(invoice.due_date).getTime()) /
                              (1000 * 60 * 60 * 24)
                          )}{' '}
                          dias de atraso
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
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
  },
  planCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  planLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  planAmount: {
    fontSize: 16,
    color: '#6B7280',
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 24,
  },
  statusCardUrgent: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  statusDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  invoicesContainer: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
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
  invoiceCardUrgent: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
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
  invoiceAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  invoiceDueDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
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
    fontSize: 14,
    color: '#EF4444',
    fontWeight: '500',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
  },
});
