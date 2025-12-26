import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Badge } from '@gonjiu/ui';
import { Invoice } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

interface PaymentHistoryCardProps {
  invoices: Invoice[];
  onInvoicePress?: (invoice: Invoice) => void;
  loading?: boolean;
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount / 100); // Convert from cents
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('pt-BR');
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'paid':
      return { label: 'Pago', variant: 'success' as const };
    case 'overdue':
      return { label: 'Vencido', variant: 'error' as const };
    case 'open':
      return { label: 'Pendente', variant: 'warning' as const };
    default:
      return { label: status, variant: 'default' as const };
  }
};

export function PaymentHistoryCard({
  invoices,
  onInvoicePress,
  loading,
}: PaymentHistoryCardProps) {
  if (loading && invoices.length === 0) {
    return (
      <Card style={styles.card}>
        <Text style={styles.loadingText}>Carregando...</Text>
      </Card>
    );
  }

  if (invoices.length === 0) {
    return (
      <Card style={styles.card}>
        <Text style={styles.emptyText}>Nenhuma fatura registrada</Text>
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Histórico de Pagamentos</Text>
      {invoices.map((invoice) => {
        const statusBadge = getStatusBadge(invoice.status);
        const isOverdue = invoice.status === 'overdue';

        const content = (
          <View
            style={[
              styles.invoiceItem,
              isOverdue && styles.invoiceItemOverdue,
            ]}
          >
            <View style={styles.invoiceHeader}>
              <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
              <Text style={styles.amount}>{formatCurrency(invoice.amount)}</Text>
            </View>
            <Text style={styles.date}>
              Vencimento: {formatDate(invoice.due_date)}
            </Text>
            {invoice.paid_at && (
              <Text style={styles.paidDate}>
                Pago em: {formatDate(invoice.paid_at)}
              </Text>
            )}
          </View>
        );

        if (onInvoicePress) {
          return (
            <TouchableOpacity
              key={invoice.id}
              onPress={() => onInvoicePress(invoice)}
              activeOpacity={0.7}
            >
              {content}
              <View style={styles.chevron}>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </View>
            </TouchableOpacity>
          );
        }

        return <View key={invoice.id}>{content}</View>;
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  invoiceItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  invoiceItemOverdue: {
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    marginBottom: 8,
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  date: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  paidDate: {
    fontSize: 13,
    color: '#10B981',
    marginTop: 2,
  },
  chevron: {
    position: 'absolute',
    right: 8,
    top: '50%',
    marginTop: -10,
  },
  loadingText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    padding: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    padding: 16,
  },
});

