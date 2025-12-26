import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ViewStyle,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen, Header, Card, LoadingBar, EmptyState } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useInvoice } from '../../../hooks/useInvoice';
import { useCompany } from '../../../hooks/useCompany';
import { useStudentContext } from '../../../contexts/StudentContext';
import { InvoiceStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

export default function GuardianInvoiceDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();
  const {
    invoice,
    loading: invoiceLoading,
    error: invoiceError,
    refetch,
  } = useInvoice(id || null);
  const { company, loading: companyLoading } = useCompany();

  const pixKey = company?.pix_key || invoice?.pix_key || null;
  const loading = invoiceLoading || companyLoading;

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
      month: 'long',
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

  const handleCopyPix = async () => {
    if (!pixKey) {
      Alert.alert('Erro', 'Chave PIX não disponível');
      return;
    }
    try {
      await Clipboard.setStringAsync(pixKey);
      Alert.alert('Sucesso', 'Chave PIX copiada para a área de transferência');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível copiar a chave PIX');
    }
  };

  const handleContactSupport = () => {
    Alert.alert(
      'Contatar suporte',
      'Entre em contato com a escola para esclarecimentos sobre esta fatura.',
      [{ text: 'OK' }]
    );
  };

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Fatura - ${selectedStudent?.full_name || ''}`}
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

  if (invoiceError || !invoice) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Fatura - ${selectedStudent?.full_name || ''}`}
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar fatura"
            description={invoiceError || 'Fatura não encontrada'}
          />
        </View>
      </Screen>
    );
  }

  const statusColor = getStatusColor(invoice.status);
  const isPaid = invoice.status === 'paid';
  const isOverdue = invoice.status === 'overdue';

  return (
    <Screen style={styles.container}>
      <Header
        title={`Fatura - ${selectedStudent?.full_name || ''}`}
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Status - Primary Visual Element */}
        <Card
          padding="large"
          style={[
            styles.statusCard,
            isOverdue ? styles.statusCardUrgent : undefined,
            isPaid ? styles.statusCardPaid : undefined,
          ]}
        >
          <View style={styles.statusHeader}>
            <View
              style={[styles.statusDot, { backgroundColor: statusColor }]}
            />
            <Text style={styles.statusText}>
              {getStatusText(invoice.status)}
            </Text>
          </View>
          {isOverdue && (
            <Text style={styles.statusDescription}>
              Esta fatura está vencida. Entre em contato com a escola para
              regularizar o pagamento.
            </Text>
          )}
          {invoice.status === 'open' && (
            <Text style={styles.statusDescription}>
              Esta fatura está pendente de pagamento.
            </Text>
          )}
          {isPaid && invoice.paid_at && (
            <Text style={styles.statusDescription}>
              Fatura paga em {formatDate(invoice.paid_at)}.
            </Text>
          )}
        </Card>

        {/* Financial Information - Clear Grouping */}
        <Card padding="medium" style={styles.financialCard}>
          <Text style={styles.sectionTitle}>Informações da fatura</Text>

          {/* Amount */}
          <View style={styles.financialRow}>
            <Text style={styles.financialLabel}>Valor</Text>
            <Text style={styles.financialValue}>
              {formatCurrency(invoice.amount)}
            </Text>
          </View>

          {/* Due Date */}
          <View style={styles.financialRow}>
            <Text style={styles.financialLabel}>Data de vencimento</Text>
            <Text style={styles.financialValue}>
              {formatDate(invoice.due_date)}
            </Text>
          </View>

          {/* Paid Date (if paid) */}
          {invoice.paid_at && (
            <View style={styles.financialRow}>
              <Text style={styles.financialLabel}>Data de pagamento</Text>
              <Text style={styles.financialValue}>
                {formatDate(invoice.paid_at)}
              </Text>
            </View>
          )}

          {/* Issue Date */}
          <View style={styles.financialRow}>
            <Text style={styles.financialLabel}>Data de emissão</Text>
            <Text style={styles.financialValue}>
              {formatDate(invoice.created_at)}
            </Text>
          </View>
        </Card>

        {/* Payment Instructions */}
        {!isPaid && (
          <Card padding="medium" style={styles.paymentCard}>
            <Text style={styles.sectionTitle}>Instruções de pagamento</Text>
            <Text style={styles.paymentDescription}>
              Para pagar esta fatura, copie a chave PIX abaixo e faça o
              pagamento no app do seu banco.
            </Text>

            {pixKey ? (
              <View style={styles.pixKeyContainer}>
                <Text style={styles.pixKeyLabel}>Chave PIX</Text>
                <View style={styles.pixKeyBox}>
                  <Text style={styles.pixKey}>{pixKey}</Text>
                </View>
                <TouchableOpacity
                  style={styles.copyButton}
                  onPress={handleCopyPix}
                >
                  <Ionicons name="copy-outline" size={20} color="#6366F1" />
                  <Text style={styles.copyButtonText}>Copiar chave PIX</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.noPixContainer}>
                <Ionicons
                  name="information-circle-outline"
                  size={24}
                  color="#6B7280"
                />
                <Text style={styles.noPixText}>
                  Chave PIX não disponível. Entre em contato com a escola para
                  obter as informações de pagamento.
                </Text>
              </View>
            )}
          </Card>
        )}

        {/* Contact Support */}
        <TouchableOpacity
          style={styles.supportButton}
          onPress={handleContactSupport}
        >
          <Ionicons name="help-circle-outline" size={20} color="#6366F1" />
          <Text style={styles.supportButtonText}>Contatar suporte</Text>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
  statusCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  statusCardUrgent: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
  },
  statusCardPaid: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
    borderWidth: 1,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  statusDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  statusDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginTop: 4,
  },
  financialCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  financialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  financialLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  financialValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  paymentCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  paymentDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  pixKeyContainer: {
    gap: 8,
  },
  pixKeyLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  pixKeyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  pixKey: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'monospace',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#EEF2FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  noPixContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  noPixText: {
    flex: 1,
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  supportButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
});
