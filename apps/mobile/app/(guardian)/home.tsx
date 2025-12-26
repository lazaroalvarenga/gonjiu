import React, { useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  Stack,
  Button,
  LoadingBar,
  Header,
  Avatar,
  Card,
} from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useGuardianStudentHome } from '../../hooks/useGuardianStudentHome';
import { useStudentContext } from '../../contexts/StudentContext';
import { useGuardianInvoices } from '../../hooks/useGuardianInvoices';
import { useGuardianProgress } from '../../hooks/useGuardianProgress';
import { useGuardianCheckIns } from '../../hooks/useGuardianCheckIns';
import { useNetworkStatusIndicator } from '../../src/hooks/useNetworkStatus';
import { Ionicons } from '@expo/vector-icons';

export default function GuardianHomeScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();
  const { subscription, recentCheckIns, loading, error, refetch } =
    useGuardianStudentHome();
  const { invoices } = useGuardianInvoices();
  const { currentGraduation, monthlyStats } = useGuardianProgress();
  const { checkIns } = useGuardianCheckIns();
  const { OfflineBanner } = useNetworkStatusIndicator();

  // Redirect to select-student if no student is selected
  useEffect(() => {
    if (!selectedStudent) {
      router.replace('/(guardian)/select-student');
    }
  }, [selectedStudent, router]);

  if (!selectedStudent) {
    return null; // Will redirect
  }

  // Calculate financial status
  const financialStatus = useMemo(() => {
    if (!subscription) {
      return { text: 'Sem assinatura', color: '#6B7280', urgent: false };
    }

    const overdueInvoices = invoices.filter((inv) => inv.status === 'overdue');
    if (overdueInvoices.length > 0) {
      return { text: 'Vencido', color: '#EF4444', urgent: true };
    }

    const pendingInvoices = invoices.filter((inv) => inv.status === 'open');
    if (pendingInvoices.length > 0) {
      return { text: 'Pendente', color: '#F59E0B', urgent: false };
    }

    if (subscription.status === 'active') {
      return { text: 'Em dia', color: '#10B981', urgent: false };
    }

    if (subscription.status === 'past_due') {
      return { text: 'Em atraso', color: '#F59E0B', urgent: true };
    }

    return { text: 'Inativo', color: '#6B7280', urgent: false };
  }, [subscription, invoices]);

  // Calculate recent attendance consistency (last 30 days)
  const attendanceSummary = useMemo(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const recentCheckIns = checkIns.filter((ci) => {
      const checkInDate = new Date(ci.checked_in_at);
      return checkInDate >= thirtyDaysAgo;
    });

    const totalDays = 30;
    const daysWithCheckIns = new Set(
      recentCheckIns.map((ci) => new Date(ci.checked_in_at).toDateString())
    ).size;

    const consistency = Math.round((daysWithCheckIns / totalDays) * 100);

    return {
      count: recentCheckIns.length,
      days: daysWithCheckIns,
      consistency,
    };
  }, [checkIns]);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount / 100);
  };

  if (loading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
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
      {OfflineBanner}
      <Header
        title="Resumo"
        right={
          <TouchableOpacity
            onPress={() => router.push('/(guardian)/select-student')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Avatar
              src={selectedStudent.avatar_url || undefined}
              name={selectedStudent.full_name}
            />
          </TouchableOpacity>
        }
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Stack gap={24} style={styles.content}>
          {/* Student Name and Context */}
          <View style={styles.studentHeader}>
            <Avatar
              src={selectedStudent.avatar_url || undefined}
              name={selectedStudent.full_name}
              size="large"
            />
            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>
                {selectedStudent.full_name}
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/(guardian)/select-student')}
                style={styles.changeStudentButton}
              >
                <Text style={styles.changeStudentText}>Trocar aluno</Text>
                <Ionicons name="swap-horizontal" size={16} color="#6366F1" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Summary Cards - All visible without scrolling */}
          <View style={styles.summaryGrid}>
            {/* Current Belt/Progress */}
            <Card padding="medium" style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Faixa atual</Text>
              {currentGraduation ? (
                <View style={styles.beltInfo}>
                  <View
                    style={[
                      styles.beltCircle,
                      { backgroundColor: currentGraduation.belt_color },
                    ]}
                  />
                  <Text style={styles.beltName}>{currentGraduation.name}</Text>
                </View>
              ) : (
                <Text style={styles.summaryValue}>Sem graduação</Text>
              )}
              <TouchableOpacity
                style={styles.summaryAction}
                onPress={() => router.push('./progress' as any)}
              >
                <Text style={styles.summaryActionText}>Ver progresso</Text>
                <Ionicons name="chevron-forward" size={16} color="#6366F1" />
              </TouchableOpacity>
            </Card>

            {/* Attendance Summary */}
            <Card padding="medium" style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Presença (30 dias)</Text>
              <Text style={styles.summaryValue}>
                {attendanceSummary.count} aulas
              </Text>
              <Text style={styles.summarySubtext}>
                {attendanceSummary.days} dias com presença
              </Text>
              <TouchableOpacity
                style={styles.summaryAction}
                onPress={() => router.push('./check-ins' as any)}
              >
                <Text style={styles.summaryActionText}>Ver histórico</Text>
                <Ionicons name="chevron-forward" size={16} color="#6366F1" />
              </TouchableOpacity>
            </Card>

            {/* Financial Status */}
            <Card padding="medium" style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Status financeiro</Text>
              <View style={styles.financialStatus}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: financialStatus.color },
                  ]}
                />
                <Text style={styles.summaryValue}>{financialStatus.text}</Text>
              </View>
              {subscription?.prices?.amount && (
                <Text style={styles.summarySubtext}>
                  {formatCurrency(subscription.prices.amount)}/mês
                </Text>
              )}
              <TouchableOpacity
                style={styles.summaryAction}
                onPress={() => router.push('./invoices' as any)}
              >
                <Text style={styles.summaryActionText}>Ver faturas</Text>
                <Ionicons name="chevron-forward" size={16} color="#6366F1" />
              </TouchableOpacity>
            </Card>
          </View>

          {/* Quick Access Links */}
          <Card padding="medium">
            <Text style={styles.sectionTitle}>Acesso rápido</Text>
            <Stack gap={12} style={styles.quickLinks}>
              <TouchableOpacity
                style={styles.quickLink}
                onPress={() => router.push('./progress' as any)}
              >
                <Ionicons name="trophy-outline" size={20} color="#6B7280" />
                <Text style={styles.quickLinkText}>Progresso detalhado</Text>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickLink}
                onPress={() => router.push('./check-ins' as any)}
              >
                <Ionicons name="calendar-outline" size={20} color="#6B7280" />
                <Text style={styles.quickLinkText}>Histórico de presença</Text>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickLink}
                onPress={() => router.push('./invoices' as any)}
              >
                <Ionicons name="receipt-outline" size={20} color="#6B7280" />
                <Text style={styles.quickLinkText}>Faturas e pagamentos</Text>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </Stack>
          </Card>
        </Stack>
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
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    marginTop: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  content: {
    flex: 1,
  },
  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 8,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  changeStudentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  changeStudentText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  summaryGrid: {
    gap: 16,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  summarySubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  beltInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  beltCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  beltName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  financialStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  summaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  summaryActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  quickLinks: {
    marginTop: 8,
  },
  quickLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  quickLinkText: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
});
