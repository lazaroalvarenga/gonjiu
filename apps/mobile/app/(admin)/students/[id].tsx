import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen, Header, Card, LoadingBar, Avatar, Button } from '@gonjiu/ui';
import { useStudent } from '../../../hooks/useStudent';
import { useAllCheckIns } from '../../../hooks/useAllCheckIns';
import { apiRequest } from '../../../src/utils/apiClient';
import { Ionicons } from '@expo/vector-icons';

interface Subscription {
  id: string;
  status: 'active' | 'past_due' | 'canceled' | 'unpaid';
  current_period_end: string;
  prices?: {
    products?: {
      name: string;
    };
  };
}

interface GraduationHistoryItem {
  id: string;
  awarded_at: string;
  graduation_levels: {
    name: string;
    belt_color: string;
  };
}

export default function AdminStudentDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    student,
    loading: studentLoading,
    error: studentError,
    refetch,
  } = useStudent(id || null);
  const { checkIns } = useAllCheckIns();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [graduationHistory, setGraduationHistory] = useState<
    GraduationHistoryItem[]
  >([]);
  const [loadingData, setLoadingData] = useState(true);

  // Fetch additional data
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;

      setLoadingData(true);
      try {
        // Fetch subscription
        const subscriptionRes = await apiRequest<Subscription[]>(
          `/subscriptions?profileId=${id}`,
          { method: 'GET' }
        );
        if (subscriptionRes.ok && subscriptionRes.data) {
          const activeSub = subscriptionRes.data.find(
            (s) => s.status === 'active' || s.status === 'past_due'
          );
          setSubscription(activeSub || subscriptionRes.data[0] || null);
        }

        // Fetch invoices
        const invoicesRes = await apiRequest<any[]>(
          `/invoices?profileId=${id}`,
          { method: 'GET' }
        );
        if (invoicesRes.ok && invoicesRes.data) {
          setInvoices(invoicesRes.data);
        }

        // Fetch graduation history
        const AsyncStorage = (
          await import('@react-native-async-storage/async-storage')
        ).default;
        const sessionData = await AsyncStorage.getItem('@gonjiu:session');
        if (sessionData) {
          const session = JSON.parse(sessionData);
          const accessToken = session.accessToken;
          const API_URL =
            process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

          const historyRes = await fetch(
            `${API_URL}/graduations/history/${id}`,
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
              },
            }
          );

          if (historyRes.ok) {
            const history: GraduationHistoryItem[] = await historyRes.json();
            setGraduationHistory(history);
          }
        }
      } catch (err: any) {
        console.error('Error fetching student data:', err);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [id]);

  const loading = studentLoading || loadingData;

  // Get student check-ins
  const studentCheckIns = useMemo(() => {
    if (!id) return [];
    return checkIns.filter((ci) => ci.profile_id === id);
  }, [checkIns, id]);

  // Calculate summaries
  const attendanceSummary = useMemo(() => {
    const total = studentCheckIns.length;
    const thisMonth = studentCheckIns.filter((ci) => {
      const checkInDate = new Date(ci.checked_in_at);
      const now = new Date();
      return (
        checkInDate.getMonth() === now.getMonth() &&
        checkInDate.getFullYear() === now.getFullYear()
      );
    }).length;
    return { total, thisMonth };
  }, [studentCheckIns]);

  const progressSummary = useMemo(() => {
    const currentGraduation = graduationHistory[0] || null;
    return { currentGraduation, totalGraduations: graduationHistory.length };
  }, [graduationHistory]);

  const financialSummary = useMemo(() => {
    const paid = invoices.filter((inv) => inv.status === 'paid').length;
    const pending = invoices.filter((inv) => inv.status === 'open').length;
    const overdue = invoices.filter((inv) => inv.status === 'overdue').length;
    return { paid, pending, overdue, total: invoices.length };
  }, [invoices]);

  const getEnrollmentStatus = () => {
    if (!subscription) {
      return { text: 'Sem matrícula', color: '#6B7280' };
    }
    switch (subscription.status) {
      case 'active':
        return { text: 'Ativo', color: '#10B981' };
      case 'past_due':
        return { text: 'Atrasado', color: '#F59E0B' };
      case 'canceled':
        return { text: 'Cancelado', color: '#6B7280' };
      case 'unpaid':
        return { text: 'Não pago', color: '#EF4444' };
      default:
        return { text: 'Desconhecido', color: '#6B7280' };
    }
  };

  const formatDate = (dateString: string | null): string => {
    if (!dateString) return 'Não informado';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes do Aluno"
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

  if (studentError || !student) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes do Aluno"
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
          <Text style={styles.errorText}>
            {studentError || 'Aluno não encontrado'}
          </Text>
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

  const enrollmentStatus = getEnrollmentStatus();

  return (
    <Screen style={styles.container}>
      <Header
        title="Detalhes do Aluno"
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Basic Information - Summary */}
        <Card padding="medium" style={styles.summaryCard}>
          <View style={styles.studentHeader}>
            <Avatar
              src={student.avatar_url || undefined}
              name={student.full_name}
              size="xlarge"
            />
            <View style={styles.studentHeaderInfo}>
              <Text style={styles.studentName}>{student.full_name}</Text>
              <Text style={styles.studentEmail}>{student.email}</Text>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: `${enrollmentStatus.color}15` },
                ]}
              >
                <Text
                  style={[styles.statusText, { color: enrollmentStatus.color }]}
                >
                  {enrollmentStatus.text}
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Enrollment Status - Summary */}
        <Card padding="medium" style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Status de Matrícula</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {subscription?.prices?.products?.name || 'Sem plano'}
              </Text>
              <Text style={styles.summaryLabel}>Plano atual</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {subscription
                  ? formatDate(subscription.current_period_end)
                  : '-'}
              </Text>
              <Text style={styles.summaryLabel}>Vencimento</Text>
            </View>
          </View>
        </Card>

        {/* Attendance Summary */}
        <Card padding="medium" style={styles.summaryCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Presença</Text>
          </View>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{attendanceSummary.total}</Text>
              <Text style={styles.summaryLabel}>Total de presenças</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {attendanceSummary.thisMonth}
              </Text>
              <Text style={styles.summaryLabel}>Este mês</Text>
            </View>
          </View>
        </Card>

        {/* Progress Summary */}
        <Card padding="medium" style={styles.summaryCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Progresso</Text>
          </View>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {progressSummary.currentGraduation
                  ? progressSummary.currentGraduation.graduation_levels.name
                  : 'Sem graduação'}
              </Text>
              <Text style={styles.summaryLabel}>Faixa atual</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {progressSummary.totalGraduations}
              </Text>
              <Text style={styles.summaryLabel}>Total de graduações</Text>
            </View>
          </View>
        </Card>

        {/* Financial Status */}
        <Card padding="medium" style={styles.summaryCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Status Financeiro</Text>
          </View>
          <View style={styles.financialSummary}>
            <View style={styles.financialItem}>
              <View style={[styles.financialBadge, styles.financialBadgePaid]}>
                <Ionicons name="checkmark-circle" size={16} color="#10B981" />
              </View>
              <Text style={styles.financialValue}>{financialSummary.paid}</Text>
              <Text style={styles.financialLabel}>Pagas</Text>
            </View>
            <View style={styles.financialItem}>
              <View
                style={[styles.financialBadge, styles.financialBadgePending]}
              >
                <Ionicons name="time-outline" size={16} color="#F59E0B" />
              </View>
              <Text style={styles.financialValue}>
                {financialSummary.pending}
              </Text>
              <Text style={styles.financialLabel}>Pendentes</Text>
            </View>
            <View style={styles.financialItem}>
              <View
                style={[styles.financialBadge, styles.financialBadgeOverdue]}
              >
                <Ionicons name="alert-circle" size={16} color="#EF4444" />
              </View>
              <Text style={styles.financialValue}>
                {financialSummary.overdue}
              </Text>
              <Text style={styles.financialLabel}>Vencidas</Text>
            </View>
          </View>
        </Card>

        {/* Basic Information - Details */}
        <Card padding="medium" style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Informações Básicas</Text>
          <View style={styles.detailsList}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Nome completo</Text>
              <Text style={styles.detailValue}>{student.full_name}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Email</Text>
              <Text style={styles.detailValue}>{student.email}</Text>
            </View>
            {student.phone && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Telefone</Text>
                <Text style={styles.detailValue}>{student.phone}</Text>
              </View>
            )}
            {student.birth_date && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Data de nascimento</Text>
                <Text style={styles.detailValue}>
                  {formatDate(student.birth_date)}
                </Text>
              </View>
            )}
            {student.emergency_contact_name && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Contato de emergência</Text>
                <Text style={styles.detailValue}>
                  {student.emergency_contact_name}
                  {student.emergency_contact_phone &&
                    ` - ${student.emergency_contact_phone}`}
                </Text>
              </View>
            )}
            {student.medical_notes && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Observações médicas</Text>
                <Text style={styles.detailValue}>{student.medical_notes}</Text>
              </View>
            )}
          </View>
        </Card>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <Button
            title="Editar informações"
            onPress={() => router.push(`/(admin)/students/${id}/edit` as any)}
            fullWidth
            variant="primary"
            style={styles.actionButton}
          />
          <Button
            title="Ver faturas"
            onPress={() => {
              // TODO: Navigate to invoices filtered by student when filtering is implemented
              // For now, navigate to all invoices
              router.push('/(admin)/invoices' as any);
            }}
            fullWidth
            variant="secondary"
            style={styles.actionButton}
          />
          {/* TODO: Add links for progress and attendance when admin views are created */}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
  },
  summaryCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  studentHeaderInfo: {
    flex: 1,
    gap: 8,
  },
  studentName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  studentEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 24,
  },
  summaryItem: {
    flex: 1,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  financialSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 16,
  },
  financialItem: {
    alignItems: 'center',
    gap: 8,
  },
  financialBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  financialBadgePaid: {
    backgroundColor: '#F0FDF4',
  },
  financialBadgePending: {
    backgroundColor: '#FFFBEB',
  },
  financialBadgeOverdue: {
    backgroundColor: '#FEF2F2',
  },
  financialValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  financialLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  detailsCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  detailsList: {
    gap: 16,
  },
  detailRow: {
    gap: 4,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 16,
    color: '#111827',
  },
  actionsContainer: {
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    marginBottom: 0,
  },
});
