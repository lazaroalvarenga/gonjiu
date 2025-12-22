import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, LoadingBar, EmptyState, Card } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useGuardianInvoices } from '../../hooks/useGuardianInvoices';
import { useStudentContext } from '../../contexts/StudentContext';
import { useCompany } from '../../hooks/useCompany';
import { InvoiceStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

export default function GuardianInvoicesScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();
  const [filter, setFilter] = useState<'all' | 'open' | 'paid'>('all');
  const {
    invoices,
    loading: invoicesLoading,
    error: invoicesError,
    refetch,
  } = useGuardianInvoices();
  const { company, loading: companyLoading } = useCompany();

  // Redirect if no student selected
  useEffect(() => {
    if (!selectedStudent) {
      router.replace('/(guardian)/select-student');
    }
  }, [selectedStudent, router]);

  if (!selectedStudent) {
    return null;
  }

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
    if (filter === 'all') return invoices;
    if (filter === 'open') {
      return invoices.filter(
        (inv) => inv.status === 'open' || inv.status === 'overdue'
      );
    }
    return invoices.filter((inv) => inv.status === 'paid');
  }, [invoices, filter]);

  // Group overdue invoices
  const overdueInvoices = useMemo(() => {
    return invoices.filter((inv) => inv.status === 'overdue');
  }, [invoices]);

  const handleCopyPix = async () => {
    if (!pixKey) {
      Alert.alert('Erro', 'Chave PIX não configurada');
      return;
    }

    try {
      await Clipboard.setStringAsync(pixKey);
      Alert.alert('Sucesso', 'Chave PIX copiada para a área de transferência');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível copiar a chave PIX');
    }
  };

  if (invoicesLoading || companyLoading) {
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

  if (invoicesError) {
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
          <Text style={styles.errorText}>{invoicesError}</Text>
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
        title={`Faturas - ${selectedStudent.full_name}`}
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
        {/* Student Context Banner */}
        <View style={styles.studentBanner}>
          <View style={styles.studentBannerContent}>
            <Text style={styles.studentBannerLabel}>Visualizando</Text>
            <Text style={styles.studentBannerName}>
              {selectedStudent.full_name}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(guardian)/select-student' as any)}
            style={styles.changeStudentButton}
          >
            <Ionicons name="swap-horizontal" size={16} color="#6366F1" />
            <Text style={styles.changeStudentText}>Trocar</Text>
          </TouchableOpacity>
        </View>

        {/* Overdue Summary */}
        {overdueInvoices.length > 0 && (
          <Card padding="medium" style={styles.overdueSummaryCard}>
            <View style={styles.overdueSummaryHeader}>
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <Text style={styles.overdueSummaryTitle}>
                {overdueInvoices.length} Fatura(s) Vencida(s)
              </Text>
            </View>
            <Text style={styles.overdueSummaryAmount}>
              Total:{' '}
              {formatCurrency(
                overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0)
              )}
            </Text>
            <Text style={styles.overdueSummaryDescription}>
              Regularize para continuar treinando
            </Text>
          </Card>
        )}

        {/* Filters */}
        <View style={styles.filters}>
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

        {/* Invoices List */}
        {filteredInvoices.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title="Nenhuma fatura encontrada"
            description={
              filter === 'all'
                ? 'Não há faturas para este aluno.'
                : filter === 'open'
                  ? 'Não há faturas pendentes.'
                  : 'Não há faturas pagas.'
            }
          />
        ) : (
          <View style={styles.invoicesList}>
            {filteredInvoices.map((invoice) => {
              const isPaidRecently =
                invoice.status === 'paid' &&
                invoice.paid_at &&
                new Date(invoice.paid_at).getTime() >
                  Date.now() - 24 * 60 * 60 * 1000;

              return (
                <TouchableOpacity
                  key={invoice.id}
                  style={styles.invoiceCard}
                  onPress={() =>
                    router.push(`/(guardian)/invoices/${invoice.id}` as any)
                  }
                >
                  <View style={styles.invoiceHeader}>
                    <View style={styles.invoiceInfo}>
                      <Text style={styles.invoiceAmount}>
                        {formatCurrency(invoice.amount)}
                      </Text>
                      <Text style={styles.invoiceDate}>
                        Vencimento: {formatDate(invoice.due_date)}
                      </Text>
                    </View>
                    <View style={styles.invoiceStatus}>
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
                            styles.statusText,
                            { color: getStatusColor(invoice.status) },
                          ]}
                        >
                          {getStatusText(invoice.status)}
                        </Text>
                      </View>
                      {isPaidRecently && (
                        <View style={styles.recentlyPaidBadge}>
                          <Text style={styles.recentlyPaidText}>
                            Paga recentemente
                          </Text>
                        </View>
                      )}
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
              );
            })}
          </View>
        )}

        {/* PIX Key Info */}
        {pixKey && (
          <Card padding="medium" style={styles.pixCard}>
            <View style={styles.pixHeader}>
              <Ionicons name="qr-code-outline" size={24} color="#6366F1" />
              <Text style={styles.pixTitle}>Chave PIX</Text>
            </View>
            <Text style={styles.pixKey}>{pixKey}</Text>
            <TouchableOpacity
              style={styles.copyPixButton}
              onPress={handleCopyPix}
            >
              <Ionicons name="copy-outline" size={20} color="#6366F1" />
              <Text style={styles.copyPixText}>Copiar chave PIX</Text>
            </TouchableOpacity>
          </Card>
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
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#6366F1',
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  studentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  studentBannerContent: {
    flex: 1,
  },
  studentBannerLabel: {
    fontSize: 12,
    color: '#6366F1',
    fontWeight: '500',
    marginBottom: 2,
  },
  studentBannerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  changeStudentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  changeStudentText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6366F1',
  },
  overdueSummaryCard: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
    marginBottom: 24,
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
    fontSize: 20,
    fontWeight: '700',
    color: '#991B1B',
    marginBottom: 4,
  },
  overdueSummaryDescription: {
    fontSize: 14,
    color: '#991B1B',
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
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
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  invoicesList: {
    gap: 12,
    marginBottom: 24,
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
    alignItems: 'flex-end',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  recentlyPaidBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  recentlyPaidText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#065F46',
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
  pixCard: {
    backgroundColor: '#EEF2FF',
    borderColor: '#C7D2FE',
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
  pixKey: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    fontFamily: 'monospace',
  },
  copyPixButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  copyPixText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
});
