import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  Header,
  LoadingBar,
  EmptyState,
  Card,
  Button,
  Input,
} from '@gonjiu/ui';
import { usePendingRegistrations } from '../../../hooks/usePendingRegistrations';
import { useAdminProducts } from '../../../hooks/useAdminProducts';
import { PendingRegistration, ApproveRegistration } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../../src/utils/apiClient';

export default function PendingRegistrationsScreen() {
  const router = useRouter();
  const { registrations, loading, refetch } = usePendingRegistrations();
  const { products, loading: loadingProducts } = useAdminProducts();
  const [selectedRegistration, setSelectedRegistration] =
    useState<PendingRegistration | null>(null);
  const [approvalModalVisible, setApprovalModalVisible] = useState(false);
  const [approving, setApproving] = useState(false);

  // Get all prices from all products
  const allPrices = products
    .flatMap((product) => product.prices || [])
    .filter((p) => p.active);

  const formatCurrency = (cents: number): string => {
    const reais = cents / 100;
    return reais.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleApprove = async (registration: PendingRegistration) => {
    setSelectedRegistration(registration);
    setApprovalModalVisible(true);
  };

  const handleSubmitApproval = async (
    type: 'student' | 'lead',
    priceId?: string,
    adjustedAmount?: number,
    graduationId?: string,
    guardianId?: string
  ) => {
    if (!selectedRegistration) return;

    if (type === 'student' && !priceId) {
      Alert.alert('Erro', 'Selecione um plano ao aprovar como aluno');
      return;
    }

    setApproving(true);

    try {
      const payload: ApproveRegistration = {
        type,
        price_id: priceId,
        adjusted_amount: adjustedAmount,
        graduation_id: graduationId,
        guardian_id: guardianId,
      };

      const response = await apiRequest(
        `/registrations/${selectedRegistration.id}/approve`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );

      if (response.ok) {
        setApprovalModalVisible(false);
        setSelectedRegistration(null);
        await refetch();
      } else {
        throw new Error('Erro ao aprovar cadastro');
      }
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao aprovar cadastro');
    } finally {
      setApproving(false);
    }
  };

  if (loading || loadingProducts) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Cadastros Pendentes</Text>
          {registrations.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{registrations.length}</Text>
            </View>
          )}
        </View>
      </Header>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {registrations.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="Nenhum cadastro pendente"
            message="Todos os cadastros foram processados"
          />
        ) : (
          <View style={styles.list}>
            {registrations.map((registration) => (
              <Card key={registration.id} style={styles.registrationCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardHeaderLeft}>
                    <Text style={styles.cardTitle}>
                      {registration.full_name}
                    </Text>
                    <Text style={styles.cardSubtitle}>
                      {registration.email}
                    </Text>
                    <Text style={styles.cardSubtitle}>
                      {registration.phone}
                    </Text>
                  </View>
                  <View style={styles.badgeNew}>
                    <Text style={styles.badgeNewText}>Novo</Text>
                  </View>
                </View>

                <View style={styles.cardMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons
                      name="calendar-outline"
                      size={16}
                      color="#6b7280"
                    />
                    <Text style={styles.metaText}>
                      {formatDate(registration.created_at)}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons
                      name="document-text-outline"
                      size={16}
                      color="#6b7280"
                    />
                    <Text style={styles.metaText}>
                      {registration.registration_type === 'quick'
                        ? 'Rápido'
                        : 'Completo'}
                    </Text>
                  </View>
                </View>

                {registration.guardian_name && (
                  <View style={styles.guardianInfo}>
                    <Ionicons name="person-outline" size={16} color="#6366f1" />
                    <Text style={styles.guardianText}>
                      Responsável: {registration.guardian_name}
                    </Text>
                  </View>
                )}

                <View style={styles.cardActions}>
                  <Button
                    title="Ver Detalhes"
                    onPress={() => {
                      setSelectedRegistration(registration);
                      setApprovalModalVisible(true);
                    }}
                    variant="secondary"
                    style={styles.actionButton}
                  />
                  <Button
                    title="Aprovar"
                    onPress={() => handleApprove(registration)}
                    style={styles.actionButton}
                  />
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Approval Modal */}
      <Modal
        visible={approvalModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setApprovalModalVisible(false)}
      >
        <ApprovalModal
          registration={selectedRegistration}
          prices={allPrices}
          products={products}
          onApprove={handleSubmitApproval}
          onClose={() => {
            setApprovalModalVisible(false);
            setSelectedRegistration(null);
          }}
          loading={approving}
        />
      </Modal>
    </Screen>
  );
}

interface ApprovalModalProps {
  registration: PendingRegistration | null;
  prices: any[];
  products: any[];
  onApprove: (
    type: 'student' | 'lead',
    priceId?: string,
    adjustedAmount?: number,
    graduationId?: string,
    guardianId?: string
  ) => void;
  onClose: () => void;
  loading: boolean;
}

function ApprovalModal({
  registration,
  prices,
  products,
  onApprove,
  onClose,
  loading,
}: ApprovalModalProps) {
  const [approvalType, setApprovalType] = useState<'student' | 'lead'>(
    'student'
  );
  const [selectedPriceId, setSelectedPriceId] = useState<string>('');
  const [adjustedAmount, setAdjustedAmount] = useState<string>('');

  if (!registration) return null;

  const formatCurrency = (cents: number): string => {
    const reais = cents / 100;
    return reais.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const selectedPrice = prices.find((p) => p.id === selectedPriceId);
  const finalAmount = adjustedAmount
    ? parseInt(adjustedAmount) * 100
    : selectedPrice?.amount || 0;

  return (
    <Screen style={styles.modalContainer}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Aprovar Cadastro</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.modalContent}>
        <View style={styles.modalSection}>
          <Text style={styles.sectionTitle}>Dados do Cadastro</Text>
          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>Nome:</Text>
            <Text style={styles.dataValue}>{registration.full_name}</Text>
          </View>
          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>Email:</Text>
            <Text style={styles.dataValue}>{registration.email}</Text>
          </View>
          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>Telefone:</Text>
            <Text style={styles.dataValue}>{registration.phone}</Text>
          </View>
          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>Data de Nascimento:</Text>
            <Text style={styles.dataValue}>
              {new Date(registration.birth_date).toLocaleDateString('pt-BR')}
            </Text>
          </View>
        </View>

        <View style={styles.modalSection}>
          <Text style={styles.sectionTitle}>Tipo de Aprovação</Text>
          <View style={styles.radioGroup}>
            <TouchableOpacity
              style={[
                styles.radioOption,
                approvalType === 'student' && styles.radioOptionActive,
              ]}
              onPress={() => setApprovalType('student')}
            >
              <Ionicons
                name={
                  approvalType === 'student'
                    ? 'radio-button-on'
                    : 'radio-button-off'
                }
                size={20}
                color={approvalType === 'student' ? '#6366f1' : '#999'}
              />
              <Text style={styles.radioLabel}>Aluno (com plano)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.radioOption,
                approvalType === 'lead' && styles.radioOptionActive,
              ]}
              onPress={() => setApprovalType('lead')}
            >
              <Ionicons
                name={
                  approvalType === 'lead'
                    ? 'radio-button-on'
                    : 'radio-button-off'
                }
                size={20}
                color={approvalType === 'lead' ? '#6366f1' : '#999'}
              />
              <Text style={styles.radioLabel}>Lead (sem plano)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {approvalType === 'student' && (
          <View style={styles.modalSection}>
            <Text style={styles.sectionTitle}>Plano</Text>
            <ScrollView style={styles.pricesList}>
              {prices.map((price) => {
                // Find product that contains this price
                const product = products.find((p) =>
                  p.prices?.some((pr: any) => pr.id === price.id)
                );
                return (
                  <TouchableOpacity
                    key={price.id}
                    style={[
                      styles.priceOption,
                      selectedPriceId === price.id && styles.priceOptionActive,
                    ]}
                    onPress={() => setSelectedPriceId(price.id)}
                  >
                    <View style={styles.priceOptionContent}>
                      <Text style={styles.priceName}>
                        {product?.name || 'Plano'}
                      </Text>
                      <Text style={styles.priceAmount}>
                        {formatCurrency(price.amount)}
                      </Text>
                    </View>
                    <Ionicons
                      name={
                        selectedPriceId === price.id
                          ? 'checkmark-circle'
                          : 'ellipse-outline'
                      }
                      size={24}
                      color={selectedPriceId === price.id ? '#6366f1' : '#999'}
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {selectedPrice && (
              <View style={styles.adjustAmount}>
                <Text style={styles.label}>Ajustar Valor (opcional)</Text>
                <Text style={styles.helperText}>
                  Valor original: {formatCurrency(selectedPrice.amount)}
                </Text>
                <Input
                  placeholder="Ex: 150.00"
                  value={adjustedAmount}
                  onChangeText={setAdjustedAmount}
                  keyboardType="decimal-pad"
                />
                {adjustedAmount && (
                  <Text style={styles.finalAmount}>
                    Valor final: {formatCurrency(finalAmount)}
                  </Text>
                )}
              </View>
            )}
          </View>
        )}

        <Button
          title="Confirmar Aprovação"
          onPress={() =>
            onApprove(
              approvalType,
              selectedPriceId || undefined,
              finalAmount || undefined
            )
          }
          loading={loading}
          disabled={approvalType === 'student' && !selectedPriceId}
          style={styles.approveButton}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    padding: 16,
  },
  backButton: {
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  badge: {
    backgroundColor: '#ef4444',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  list: {
    gap: 16,
  },
  registrationCard: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 2,
  },
  badgeNew: {
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeNewText: {
    color: '#92400e',
    fontSize: 12,
    fontWeight: '600',
  },
  cardMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6b7280',
  },
  guardianInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    backgroundColor: '#eef2ff',
    borderRadius: 8,
    marginBottom: 12,
  },
  guardianText: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '500',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  modalContent: {
    padding: 16,
    gap: 24,
  },
  modalSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  dataLabel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  dataValue: {
    fontSize: 14,
    color: '#000',
  },
  radioGroup: {
    gap: 12,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    gap: 12,
  },
  radioOptionActive: {
    borderColor: '#6366f1',
    backgroundColor: '#eef2ff',
  },
  radioLabel: {
    fontSize: 16,
    color: '#000',
  },
  pricesList: {
    maxHeight: 200,
  },
  priceOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    marginBottom: 8,
  },
  priceOptionActive: {
    borderColor: '#6366f1',
    backgroundColor: '#eef2ff',
  },
  priceOptionContent: {
    flex: 1,
  },
  priceName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  priceAmount: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  adjustAmount: {
    marginTop: 12,
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  helperText: {
    fontSize: 12,
    color: '#6b7280',
  },
  finalAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10b981',
  },
  approveButton: {
    marginTop: 8,
  },
});
