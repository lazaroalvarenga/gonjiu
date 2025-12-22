import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Screen,
  Header,
  Card,
  Badge,
  LoadingBar,
  EmptyState,
  Button,
} from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useInvoice } from '../../../hooks/useInvoice';
import { useUpdateInvoice } from '../../../hooks/useUpdateInvoice';
import { useStudentProfile } from '../../../hooks/useStudentProfile';
import { InvoiceStatus, PaymentMethod } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useCompany } from '../../../hooks/useCompany';

export default function AdminInvoiceDetailsScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    invoice,
    loading: invoiceLoading,
    error: invoiceError,
    refetch,
  } = useInvoice(id || null);
  const { updateInvoice, loading: updatingInvoice } = useUpdateInvoice();
  const { company, loading: companyLoading } = useCompany();
  const profileId = invoice?.subscriptions?.profile_id;
  const { student } = useStudentProfile(profileId || null);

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
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: InvoiceStatus) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'overdue':
        return 'error';
      case 'open':
        return 'warning';
      default:
        return 'default';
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

  const getPaymentMethodText = (method: PaymentMethod | null) => {
    switch (method) {
      case 'pix':
        return 'PIX';
      case 'manual':
        return 'Manual';
      default:
        return 'Não informado';
    }
  };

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

  const handleMarkAsPaid = () => {
    if (!invoice || !id) return;

    Alert.alert(
      'Confirmar pagamento',
      `Deseja marcar esta fatura de ${formatCurrency(invoice.amount)} como paga?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            const result = await updateInvoice(id, {
              status: 'paid',
              payment_method: 'manual',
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

  const handleMarkAsOverdue = () => {
    if (!invoice || !id) return;

    Alert.alert(
      'Marcar como vencida',
      `Deseja marcar esta fatura como vencida?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          style: 'destructive',
          onPress: async () => {
            const result = await updateInvoice(id, {
              status: 'overdue',
            });

            if (result.success) {
              Alert.alert('Sucesso', 'Fatura marcada como vencida!');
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

  if (loading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando fatura...</Text>
        </View>
      </Screen>
    );
  }

  if (invoiceError || !invoice) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Fatura"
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
            title="Erro ao carregar fatura"
            description={invoiceError || 'Fatura não encontrada'}
          />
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

  const isOverdue = invoice.status === 'overdue';
  const isPaid = invoice.status === 'paid';
  const daysOverdue = isOverdue
    ? Math.floor(
        (Date.now() - new Date(invoice.due_date).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  const studentName =
    student?.full_name || student?.email || 'Aluno desconhecido';

  return (
    <Screen style={styles.container}>
      <Header
        title="Detalhes da Fatura"
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
      />
      <LoadingBar visible={updatingInvoice} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Status Badge */}
        <View style={styles.statusContainer}>
          <Badge
            label={getStatusText(invoice.status)}
            variant={getStatusColor(invoice.status)}
            size="large"
          />
          {isOverdue && (
            <Text style={styles.overdueDays}>
              {daysOverdue} {daysOverdue === 1 ? 'dia' : 'dias'} de atraso
            </Text>
          )}
        </View>

        {/* Amount Card */}
        <Card padding="medium" style={styles.amountCard}>
          <Text style={styles.amountLabel}>Valor</Text>
          <Text style={styles.amountValue}>
            {formatCurrency(invoice.amount)}
          </Text>
        </Card>

        {/* Invoice Details */}
        <Card padding="medium" style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Aluno</Text>
            <Text style={styles.detailValue}>{studentName}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Vencimento</Text>
            <Text style={styles.detailValue}>
              {formatDate(invoice.due_date)}
            </Text>
          </View>
          {invoice.paid_at && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Data de pagamento</Text>
              <Text style={styles.detailValue}>
                {formatDateTime(invoice.paid_at)}
              </Text>
            </View>
          )}
          {invoice.payment_method && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Método de pagamento</Text>
              <Text style={styles.detailValue}>
                {getPaymentMethodText(invoice.payment_method)}
              </Text>
            </View>
          )}
          {invoice.subscriptions?.prices?.products?.name && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Plano</Text>
              <Text style={styles.detailValue}>
                {invoice.subscriptions.prices.products.name}
              </Text>
            </View>
          )}
        </Card>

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

        {/* Actions */}
        {!isPaid && (
          <View style={styles.actionsContainer}>
            <Button
              title="Marcar como paga"
              onPress={handleMarkAsPaid}
              disabled={updatingInvoice}
              fullWidth
              style={styles.actionButton}
            />
            {!isOverdue && (
              <Button
                title="Marcar como vencida"
                onPress={handleMarkAsOverdue}
                disabled={updatingInvoice}
                variant="secondary"
                fullWidth
                style={styles.actionButton}
              />
            )}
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
    marginTop: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    gap: 24,
  },
  statusContainer: {
    alignItems: 'center',
    gap: 8,
  },
  overdueDays: {
    fontSize: 14,
    color: '#EF4444',
    fontWeight: '600',
  },
  amountCard: {
    backgroundColor: '#EEF2FF',
    borderColor: '#C7D2FE',
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  amountValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
  },
  detailsCard: {
    gap: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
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
  actionsContainer: {
    gap: 12,
  },
  actionButton: {
    marginTop: 8,
  },
});
