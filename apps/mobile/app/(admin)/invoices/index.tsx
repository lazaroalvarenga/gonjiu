import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  Header,
  LoadingBar,
  EmptyState,
  Badge,
  Card,
  Button,
} from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import {
  useAdminInvoices,
  InvoiceWithStudent,
} from '../../../hooks/useAdminInvoices';
import { useUpdateInvoice } from '../../../hooks/useUpdateInvoice';
import { InvoiceStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

export default function AdminInvoicesListScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { invoices, loading, error, refetch } = useAdminInvoices();
  const { updateInvoice, loading: updatingInvoice } = useUpdateInvoice();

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

  // Sort invoices: overdue first, then open, then paid
  const sortedInvoices = useMemo(() => {
    const sorted = [...invoices];
    sorted.sort((a, b) => {
      // Overdue first
      if (a.status === 'overdue' && b.status !== 'overdue') return -1;
      if (b.status === 'overdue' && a.status !== 'overdue') return 1;
      // Then open
      if (a.status === 'open' && b.status === 'paid') return -1;
      if (b.status === 'open' && a.status === 'paid') return 1;
      // Then by due date (earliest first)
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    });
    return sorted;
  }, [invoices]);

  const handleMarkAsPaid = async (invoice: InvoiceWithStudent) => {
    if (invoice.status === 'paid') {
      return;
    }

    Alert.alert(
      'Marcar como paga',
      `Tem certeza que deseja marcar a fatura de ${invoice.student?.full_name || 'aluno desconhecido'} como paga?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            const result = await updateInvoice(invoice.id, {
              status: 'paid',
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

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Faturas"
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

  if (error && invoices.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Faturas"
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar faturas"
            description={error}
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

  return (
    <Screen style={styles.container}>
      <Header
        title="Faturas"
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {sortedInvoices.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="receipt-outline" size={48} color="#9CA3AF" />}
            title="Nenhuma fatura cadastrada"
            description="As faturas aparecerão aqui quando forem geradas."
          />
        ) : (
          <View style={styles.invoicesList}>
            {sortedInvoices.map((invoice) => {
              const isOverdue = invoice.status === 'overdue';
              const isPaid = invoice.status === 'paid';
              const daysOverdue = isOverdue
                ? Math.floor(
                    (Date.now() - new Date(invoice.due_date).getTime()) /
                      (1000 * 60 * 60 * 24)
                  )
                : 0;

              return (
                <Card
                  key={invoice.id}
                  padding="medium"
                  style={[
                    styles.invoiceCard,
                    isOverdue && styles.invoiceCardOverdue,
                  ]}
                >
                  {/* Status First */}
                  <View style={styles.statusRow}>
                    <Badge
                      label={getStatusText(invoice.status)}
                      variant={
                        isPaid ? 'success' : isOverdue ? 'error' : 'warning'
                      }
                      size="medium"
                    />
                    {isOverdue && (
                      <View style={styles.overdueBadge}>
                        <Ionicons
                          name="alert-circle"
                          size={16}
                          color="#EF4444"
                        />
                        <Text style={styles.overdueDays}>
                          {daysOverdue} {daysOverdue === 1 ? 'dia' : 'dias'} de
                          atraso
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Student Name */}
                  <Text style={styles.studentName}>
                    {invoice.student?.full_name || 'Aluno desconhecido'}
                  </Text>

                  {/* Amount */}
                  <Text style={styles.invoiceAmount}>
                    {formatCurrency(invoice.amount)}
                  </Text>

                  {/* Due Date */}
                  <View style={styles.dueDateRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={16}
                      color="#6B7280"
                    />
                    <Text style={styles.dueDateText}>
                      Vencimento: {formatDate(invoice.due_date)}
                    </Text>
                  </View>

                  {/* Actions */}
                  <View style={styles.actionsRow}>
                    <Button
                      title="Ver detalhes"
                      onPress={() =>
                        router.push(`/(admin)/invoices/${invoice.id}` as any)
                      }
                      variant="secondary"
                      size="small"
                      style={styles.detailsButton}
                    />
                    {!isPaid && (
                      <Button
                        title="Marcar como paga"
                        onPress={() => handleMarkAsPaid(invoice)}
                        loading={updatingInvoice}
                        variant="primary"
                        size="small"
                        style={styles.markPaidButton}
                      />
                    )}
                  </View>
                </Card>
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
    backgroundColor: '#F9FAFB',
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
    gap: 16,
  },
  retryButton: {
    marginTop: 16,
  },
  invoicesList: {
    gap: 16,
  },
  invoiceCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  invoiceCardOverdue: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  overdueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  overdueDays: {
    fontSize: 12,
    fontWeight: '600',
    color: '#EF4444',
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  invoiceAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  dueDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  dueDateText: {
    fontSize: 14,
    color: '#6B7280',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  detailsButton: {
    flex: 1,
  },
  markPaidButton: {
    flex: 1,
  },
});
