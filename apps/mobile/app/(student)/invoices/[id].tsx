import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen, Header, Card, Badge, Button, EmptyState } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

// Mock data - será substituído por hook real depois
const MOCK_INVOICE = {
  id: '1',
  subscription_id: 'sub_1',
  amount: 15000, // R$ 150,00 em centavos
  status: 'open' as const,
  due_date: '2025-02-15',
  paid_at: null,
  created_at: '2025-01-15T10:00:00Z',
};

const MOCK_PIX_KEY = '11999998888'; // Será buscado da company depois

type InvoiceStatus = 'open' | 'paid' | 'overdue';

export default function InvoiceDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, avatarUrl } = useAuth();
  const router = useRouter();

  // In a real app, fetch invoice by id
  const invoice = MOCK_INVOICE;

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
    try {
      await Clipboard.setStringAsync(MOCK_PIX_KEY);
      Alert.alert('Sucesso', 'Chave PIX copiada para a área de transferência!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível copiar a chave PIX');
    }
  };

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
          <Text style={styles.amountValue}>{formatCurrency(invoice.amount)}</Text>
        </Card>

        {/* Details */}
        <Card style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Data de vencimento</Text>
            <Text style={styles.detailValue}>{formatDate(invoice.due_date)}</Text>
          </View>
          {invoice.paid_at && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Data de pagamento</Text>
              <Text style={styles.detailValue}>{formatDate(invoice.paid_at)}</Text>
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

            <View style={styles.pixKeyContainer}>
              <Text style={styles.pixKey}>{MOCK_PIX_KEY}</Text>
              <TouchableOpacity
                style={styles.copyButton}
                onPress={handleCopyPix}
              >
                <Ionicons name="copy-outline" size={20} color="#6366F1" />
                <Text style={styles.copyButtonText}>Copiar</Text>
              </TouchableOpacity>
            </View>

            {/* QR Code Placeholder */}
            <View style={styles.qrCodePlaceholder}>
              <Ionicons name="qr-code" size={64} color="#9CA3AF" />
              <Text style={styles.qrCodeText}>
                QR Code PIX será implementado em breve
              </Text>
            </View>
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
    backgroundColor: '#F9FAFB',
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
  qrCodePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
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
});

