import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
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
  Input,
} from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useInvoice } from '../../../hooks/useInvoice';
import { useUpdateInvoice } from '../../../hooks/useUpdateInvoice';
import { useStudentProfile } from '../../../hooks/useStudentProfile';
import { InvoiceStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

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
  const profileId = invoice?.subscriptions?.profile_id;
  const { student } = useStudentProfile(profileId || null);

  const [showNoteModal, setShowNoteModal] = useState(false);
  const [internalNote, setInternalNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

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

  const handleMarkAsPaid = () => {
    if (!invoice || !id) return;

    Alert.alert(
      'Marcar como paga',
      `Tem certeza que deseja marcar esta fatura de ${formatCurrency(invoice.amount)} como paga?`,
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

  const handleSaveNote = async () => {
    if (!id) return;

    setSavingNote(true);
    try {
      // TODO: Add admin_note field to UpdateInvoice schema when backend supports it
      // For now, we'll show a message that this feature is coming
      Alert.alert(
        'Nota interna',
        'A funcionalidade de notas internas será implementada em breve.'
      );
      setShowNoteModal(false);
      setInternalNote('');
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível salvar a nota');
    } finally {
      setSavingNote(false);
    }
  };

  if (invoiceLoading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes da Fatura"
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
          title="Detalhes da Fatura"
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
        showBackButton
        onBackPress={() => router.back()}
      />
      <LoadingBar visible={updatingInvoice} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Status as Primary Element */}
        <Card padding="large" style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Badge
              label={getStatusText(invoice.status)}
              variant={isPaid ? 'success' : isOverdue ? 'error' : 'warning'}
              size="large"
            />
            {isOverdue && (
              <View style={styles.overdueInfo}>
                <Ionicons name="alert-circle" size={20} color="#EF4444" />
                <Text style={styles.overdueDays}>
                  {daysOverdue} {daysOverdue === 1 ? 'dia' : 'dias'} de atraso
                </Text>
              </View>
            )}
          </View>
        </Card>

        {/* Financial Grouping */}
        <Card padding="medium" style={styles.financialCard}>
          <Text style={styles.sectionTitle}>Informações Financeiras</Text>
          <View style={styles.financialRow}>
            <Text style={styles.financialLabel}>Valor</Text>
            <Text style={styles.financialValue}>
              {formatCurrency(invoice.amount)}
            </Text>
          </View>
          <View style={styles.financialRow}>
            <Text style={styles.financialLabel}>Vencimento</Text>
            <Text style={styles.financialValue}>
              {formatDate(invoice.due_date)}
            </Text>
          </View>
          {invoice.paid_at && (
            <View style={styles.financialRow}>
              <Text style={styles.financialLabel}>Data de pagamento</Text>
              <Text style={styles.financialValue}>
                {formatDateTime(invoice.paid_at)}
              </Text>
            </View>
          )}
          {invoice.payment_method && (
            <View style={styles.financialRow}>
              <Text style={styles.financialLabel}>Método de pagamento</Text>
              <Text style={styles.financialValue}>
                {invoice.payment_method === 'pix'
                  ? 'PIX'
                  : invoice.payment_method === 'manual'
                    ? 'Manual'
                    : 'Não informado'}
              </Text>
            </View>
          )}
        </Card>

        {/* Student Information */}
        <TouchableOpacity
          onPress={() => {
            if (profileId) {
              router.push(`/(admin)/students/${profileId}` as any);
            }
          }}
          activeOpacity={profileId ? 0.7 : 1}
          disabled={!profileId}
        >
          <Card padding="medium" style={styles.studentCard}>
            <View style={styles.studentCardHeader}>
              <Text style={styles.sectionTitle}>Aluno</Text>
              {profileId && (
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              )}
            </View>
            <Text style={styles.studentName}>{studentName}</Text>
            {student?.email && (
              <Text style={styles.studentEmail}>{student.email}</Text>
            )}
          </Card>
        </TouchableOpacity>

        {/* Payment Records */}
        {isPaid && invoice.paid_at && (
          <Card padding="medium" style={styles.paymentCard}>
            <Text style={styles.sectionTitle}>Registro de Pagamento</Text>
            <View style={styles.paymentRecord}>
              <View style={styles.paymentRecordRow}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <View style={styles.paymentRecordInfo}>
                  <Text style={styles.paymentRecordDate}>
                    Pago em {formatDateTime(invoice.paid_at)}
                  </Text>
                  {invoice.payment_method && (
                    <Text style={styles.paymentRecordMethod}>
                      Método:{' '}
                      {invoice.payment_method === 'pix' ? 'PIX' : 'Manual'}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          </Card>
        )}

        {/* Actions */}
        <View style={styles.actionsContainer}>
          {!isPaid && (
            <Button
              title="Marcar como paga"
              onPress={handleMarkAsPaid}
              loading={updatingInvoice}
              fullWidth
              variant="primary"
              style={styles.actionButton}
            />
          )}
          <Button
            title="Adicionar nota interna"
            onPress={() => setShowNoteModal(true)}
            fullWidth
            variant="secondary"
            style={styles.actionButton}
          />
        </View>
      </ScrollView>

      {/* Note Modal */}
      <Modal
        visible={showNoteModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowNoteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nota Interna</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowNoteModal(false);
                  setInternalNote('');
                }}
              >
                <Ionicons name="close" size={24} color="#111827" />
              </TouchableOpacity>
            </View>
            <Input
              value={internalNote}
              onChangeText={setInternalNote}
              placeholder="Adicione uma nota interna sobre esta fatura..."
              multiline
              numberOfLines={6}
              style={styles.noteInput}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                onPress={() => {
                  setShowNoteModal(false);
                  setInternalNote('');
                }}
                variant="secondary"
                style={styles.modalButton}
              />
              <Button
                title="Salvar"
                onPress={handleSaveNote}
                loading={savingNote}
                variant="primary"
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>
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
    gap: 16,
  },
  retryButton: {
    marginTop: 16,
  },
  statusCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  statusHeader: {
    alignItems: 'center',
    gap: 12,
  },
  overdueInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  overdueDays: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
  },
  financialCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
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
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  studentCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  studentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  studentName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  paymentCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  paymentRecord: {
    marginTop: 8,
  },
  paymentRecordRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  paymentRecordInfo: {
    flex: 1,
  },
  paymentRecordDate: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  paymentRecordMethod: {
    fontSize: 12,
    color: '#6B7280',
  },
  actionsContainer: {
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    marginBottom: 0,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  noteInput: {
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});
