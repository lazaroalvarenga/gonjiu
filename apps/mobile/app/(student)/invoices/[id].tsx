import React from 'react';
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
} from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useInvoice } from '../../../hooks/useInvoice';
import { useCompany } from '../../../hooks/useCompany';
import { InvoiceStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { generatePIXQRCodeString } from '../../../src/utils/pixQRCode';

export default function InvoiceDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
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
      day: '2-digit',
      month: 'long',
      year: 'numeric',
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

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes da Fatura"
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
          <Text style={styles.loadingText}>Carregando fatura...</Text>
        </View>
      </Screen>
    );
  }

  if (invoiceError || !invoice) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes da Fatura"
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
            title="Erro ao carregar fatura"
            description={invoiceError || 'Fatura não encontrada'}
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
        title="Detalhes da Fatura"
        showBackButton
        onBackPress={() => router.back()}
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Status Badge */}
        <View style={styles.statusContainer}>
          <Badge
            label={getStatusText(invoice.status)}
            variant={getStatusColor(invoice.status)}
            size="large"
          />
        </View>

        {/* Amount Card */}
        <Card style={styles.amountCard}>
          <Text style={styles.amountLabel}>Valor</Text>
          <Text style={styles.amountValue}>
            {formatCurrency(invoice.amount)}
          </Text>
        </Card>

        {/* Details */}
        <Card style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Data de vencimento</Text>
            <Text style={styles.detailValue}>
              {formatDate(invoice.due_date)}
            </Text>
          </View>
          {invoice.paid_at && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Data de pagamento</Text>
              <Text style={styles.detailValue}>
                {formatDate(invoice.paid_at)}
              </Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Data de emissão</Text>
            <Text style={styles.detailValue}>
              {formatDate(invoice.created_at)}
            </Text>
          </View>
        </Card>

        {/* PIX Payment Section */}
        {invoice.status !== 'paid' && (
          <Card style={styles.pixCard}>
            <View style={styles.pixHeader}>
              <Ionicons name="qr-code-outline" size={24} color="#000000" />
              <Text style={styles.pixTitle}>Pagamento via PIX</Text>
            </View>
            <Text style={styles.pixDescription}>
              Copie a chave PIX abaixo e faça o pagamento no app do seu banco
            </Text>

            {pixKey && (
              <View style={styles.pixKeyContainer}>
                <Text style={styles.pixKey}>{pixKey}</Text>
                <TouchableOpacity
                  style={styles.copyButton}
                  onPress={handleCopyPix}
                >
                  <Ionicons name="copy-outline" size={20} color="#6366F1" />
                  <Text style={styles.copyButtonText}>Copiar</Text>
                </TouchableOpacity>
              </View>
            )}
            {!pixKey && (
              <View style={styles.pixKeyContainer}>
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color="#6B7280"
                />
                <Text style={styles.pixKeyPlaceholder}>
                  Chave PIX não configurada. Entre em contato com a escola para
                  obter dados de pagamento.
                </Text>
              </View>
            )}

            {/* QR Code */}
            {pixKey ? (
              <View style={styles.qrCodeContainer}>
                <QRCode
                  value={generatePIXQRCodeString({
                    pixKey,
                    amount: invoice.amount,
                    description: `Fatura ${invoice.id.substring(0, 8)}`,
                    merchantName: company?.name || 'Gonjiu',
                  })}
                  size={200}
                  backgroundColor="#FFFFFF"
                  color="#000000"
                />
                <Text style={styles.qrCodeHint}>
                  Escaneie com o app do seu banco para pagar via PIX
                </Text>
              </View>
            ) : (
              <View style={styles.qrCodePlaceholder}>
                <Ionicons name="qr-code" size={64} color="#9CA3AF" />
                <Text style={styles.qrCodeText}>
                  QR Code PIX não disponível
                </Text>
              </View>
            )}
          </Card>
        )}

        {/* Payment Confirmation */}
        {invoice.status === 'paid' && (
          <Card style={styles.paidCard}>
            <View style={styles.paidHeader}>
              <Ionicons name="checkmark-circle" size={32} color="#10B981" />
              <Text style={styles.paidTitle}>Fatura Paga</Text>
            </View>
            <Text style={styles.paidDate}>
              Paga em {formatDate(invoice.paid_at!)}
            </Text>
          </Card>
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
    gap: 16,
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  amountCard: {
    alignItems: 'center',
    padding: 24,
  },
  amountLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  amountValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#111827',
  },
  detailsCard: {
    gap: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  pixCard: {
    gap: 16,
  },
  pixHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pixTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  pixDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  pixKeyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  qrCodeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  qrCodePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  qrCodeText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 12,
    textAlign: 'center',
  },
  qrCodeHint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 16,
    textAlign: 'center',
    maxWidth: 200,
  },
  paidCard: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  paidHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  paidTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#166534',
  },
  paidDate: {
    fontSize: 14,
    color: '#15803D',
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
  pixKeyPlaceholder: {
    fontSize: 14,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
});
