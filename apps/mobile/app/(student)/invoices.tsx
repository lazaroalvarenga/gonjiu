import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

// Mock data - será substituído por hook real depois
const MOCK_INVOICES: Array<{
  id: string;
  subscription_id: string;
  amount: number;
  status: InvoiceStatus;
  due_date: string;
  paid_at: string | null;
  created_at: string;
}> = [
  {
    id: '1',
    subscription_id: 'sub_1',
    amount: 15000, // R$ 150,00 em centavos
    status: 'open',
    due_date: '2025-02-15',
    paid_at: null,
    created_at: '2025-01-15T10:00:00Z',
  },
  {
    id: '2',
    subscription_id: 'sub_1',
    amount: 15000,
    status: 'paid',
    due_date: '2025-01-15',
    paid_at: '2025-01-14T18:30:00Z',
    created_at: '2024-12-15T10:00:00Z',
  },
  {
    id: '3',
    subscription_id: 'sub_1',
    amount: 15000,
    status: 'overdue',
    due_date: '2024-12-15',
    paid_at: null,
    created_at: '2024-11-15T10:00:00Z',
  },
];

const MOCK_PIX_KEY = '11999998888'; // Será buscado da company depois

type InvoiceStatus = 'open' | 'paid' | 'overdue';

export default function InvoicesScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'open' | 'paid'>('all');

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
    try {
      await Clipboard.setStringAsync(MOCK_PIX_KEY);
      Alert.alert('Sucesso', 'Chave PIX copiada para a área de transferência!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível copiar a chave PIX');
    }
  };

  const filteredInvoices = MOCK_INVOICES.filter((invoice) => {
    if (filter === 'all') return true;
    if (filter === 'open')
      return invoice.status === 'open' || invoice.status === 'overdue';
    if (filter === 'paid') return invoice.status === 'paid';
    return true;
  });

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

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* PIX Key Section */}
        <View style={styles.pixSection}>
          <View style={styles.pixHeader}>
            <Ionicons name="qr-code-outline" size={24} color="#000000" />
            <Text style={styles.pixTitle}>Chave PIX</Text>
          </View>
          <View style={styles.pixContent}>
            <Text style={styles.pixKey}>{MOCK_PIX_KEY}</Text>
            <TouchableOpacity style={styles.copyButton} onPress={handleCopyPix}>
              <Ionicons name="copy-outline" size={20} color="#6366F1" />
              <Text style={styles.copyButtonText}>Copiar</Text>
            </TouchableOpacity>
          </View>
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
        <View style={styles.invoicesList}>
          {filteredInvoices.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyStateText}>
                Nenhuma fatura encontrada
              </Text>
            </View>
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
                      Esta fatura está vencida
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
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 16,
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
});
