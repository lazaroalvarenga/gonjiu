import React, { useEffect } from 'react';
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
import { useNetworkStatusIndicator } from '../../src/hooks/useNetworkStatus';
import { Ionicons } from '@expo/vector-icons';

export default function GuardianHomeScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();
  const {
    subscription,
    nextClass,
    weekClasses,
    recentCheckIns,
    loading,
    error,
    refetch,
  } = useGuardianStudentHome();
  const { invoices } = useGuardianInvoices();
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

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hoje';
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return 'Amanhã';
    }

    const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return weekdays[date.getDay()];
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const formatFullDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long',
    });
  };

  const getSubscriptionStatusText = (): string => {
    if (!subscription) return 'Erro: Sem assinatura';
    if (subscription.status === 'active') return 'Assinatura ativa';
    if (subscription.status === 'past_due') return 'Assinatura em atraso';
    return 'Assinatura inativa';
  };

  const getSubscriptionStatusColor = (): string => {
    if (!subscription) return '#EF4444';
    if (subscription.status === 'active') return '#10B981';
    if (subscription.status === 'past_due') return '#F59E0B';
    return '#EF4444';
  };

  // Mock notifications/alerts
  const mockAlerts: Array<{
    id: string;
    type: 'warning' | 'info' | 'error';
    message: string;
    action?: () => void;
  }> = [];

  // Add alert for canceled subscription
  if (subscription?.status === 'canceled') {
    mockAlerts.push({
      id: 'canceled-subscription',
      type: 'error',
      message: `${selectedStudent.full_name}: Assinatura cancelada. Entre em contato com a escola para reativar.`,
      action: () => router.push('./invoices' as any),
    });
  }

  // Add alert for overdue subscription
  if (subscription?.status === 'past_due') {
    mockAlerts.push({
      id: 'overdue',
      type: 'warning',
      message: `${selectedStudent.full_name}: Assinatura em atraso. Regularize para continuar treinando.`,
      action: () => router.push('./invoices' as any),
    });
  }

  // Add alert for no subscription
  if (!subscription) {
    mockAlerts.push({
      id: 'no-subscription',
      type: 'error',
      message: `${selectedStudent.full_name}: Erro - sem assinatura vinculada. Entre em contato com a administração.`,
    });
  }

  // Add alert for overdue invoices
  const overdueInvoices = invoices.filter((inv) => inv.status === 'overdue');
  if (overdueInvoices.length > 0) {
    const totalOverdue = overdueInvoices.reduce(
      (sum, inv) => sum + inv.amount,
      0
    );
    const totalFormatted = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(totalOverdue / 100);
    mockAlerts.push({
      id: 'overdue-invoices',
      type: 'error',
      message: `${selectedStudent.full_name}: ${overdueInvoices.length} fatura(s) vencida(s) totalizando ${totalFormatted}.`,
      action: () => router.push('./invoices' as any),
    });
  }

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
        title="Home"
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
          {/* Student Context Banner */}
          <View style={styles.studentBanner}>
            <View style={styles.studentBannerContent}>
              <Avatar
                src={selectedStudent.avatar_url || undefined}
                name={selectedStudent.full_name}
                size="medium"
              />
              <View style={styles.studentBannerInfo}>
                <Text style={styles.studentBannerLabel}>Visualizando</Text>
                <Text style={styles.studentBannerName}>
                  {selectedStudent.full_name}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/(guardian)/select-student')}
              style={styles.changeStudentButton}
            >
              <Ionicons name="swap-horizontal" size={20} color="#6366F1" />
              <Text style={styles.changeStudentText}>Trocar</Text>
            </TouchableOpacity>
          </View>

          {/* Alerts */}
          {mockAlerts.length > 0 && (
            <View style={styles.alertsContainer}>
              {mockAlerts.map((alert) => (
                <TouchableOpacity
                  key={alert.id}
                  style={[
                    styles.alertCard,
                    alert.type === 'error' && styles.alertCardError,
                    alert.type === 'warning' && styles.alertCardWarning,
                    alert.type === 'info' && styles.alertCardInfo,
                  ]}
                  onPress={alert.action}
                  activeOpacity={alert.action ? 0.7 : 1}
                >
                  <Ionicons
                    name={
                      alert.type === 'error'
                        ? 'alert-circle'
                        : alert.type === 'warning'
                          ? 'warning'
                          : 'information-circle'
                    }
                    size={20}
                    color={
                      alert.type === 'error'
                        ? '#EF4444'
                        : alert.type === 'warning'
                          ? '#F59E0B'
                          : '#3B82F6'
                    }
                  />
                  <Text style={styles.alertText}>{alert.message}</Text>
                  {alert.action && (
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#6B7280"
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Subscription Status */}
          <Card padding="medium">
            <View style={styles.subscriptionCard}>
              <View style={styles.subscriptionInfo}>
                <Text style={styles.subscriptionLabel}>
                  Status da Assinatura
                </Text>
                <View style={styles.subscriptionStatus}>
                  <View
                    style={[
                      styles.subscriptionDot,
                      { backgroundColor: getSubscriptionStatusColor() },
                    ]}
                  />
                  <Text style={styles.subscriptionText}>
                    {getSubscriptionStatusText()}
                  </Text>
                </View>
              </View>
              {subscription?.prices?.products?.name && (
                <Text style={styles.subscriptionPlan}>
                  {subscription.prices.products.name}
                </Text>
              )}
            </View>
          </Card>

          {/* Next Class */}
          {nextClass ? (
            <Card padding="medium">
              <Text style={styles.sectionTitle}>Próxima Aula</Text>
              <View style={styles.nextClassCard}>
                <View style={styles.nextClassInfo}>
                  <Text style={styles.nextClassName}>
                    {nextClass.classes?.name || 'Aula'}
                  </Text>
                  <View style={styles.nextClassDateTime}>
                    <Ionicons name="calendar" size={16} color="#6B7280" />
                    <Text style={styles.nextClassDate}>
                      {formatDate(nextClass.occurrence_date)} -{' '}
                      {formatFullDate(nextClass.occurrence_date)}
                    </Text>
                  </View>
                  <View style={styles.nextClassDateTime}>
                    <Ionicons name="time" size={16} color="#6B7280" />
                    <Text style={styles.nextClassTime}>
                      {formatTime(nextClass.start_time)} -{' '}
                      {formatTime(nextClass.end_time)}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.viewClassButton}
                  onPress={() =>
                    router.push(`/(guardian)/classes/${nextClass.id}` as any)
                  }
                >
                  <Text style={styles.viewClassButtonText}>Ver Aula</Text>
                </TouchableOpacity>
              </View>
            </Card>
          ) : (
            <Card padding="medium">
              <View style={styles.emptyClassContainer}>
                <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
                <Text style={styles.emptyClassTitle}>
                  Nenhuma aula agendada
                </Text>
                <Text style={styles.emptyClassDescription}>
                  Não há aulas agendadas para esta semana.
                </Text>
                <Button
                  title="Ver todas as aulas"
                  onPress={() => router.push('./classes' as any)}
                  variant="secondary"
                  style={styles.emptyClassButton}
                />
              </View>
            </Card>
          )}

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('./invoices' as any)}
            >
              <Ionicons name="receipt" size={24} color="#6366F1" />
              <Text style={styles.quickActionText}>Faturas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('./classes' as any)}
            >
              <Ionicons name="calendar" size={24} color="#6366F1" />
              <Text style={styles.quickActionText}>Aulas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('./progress' as any)}
            >
              <Ionicons name="trophy" size={24} color="#6366F1" />
              <Text style={styles.quickActionText}>Progresso</Text>
            </TouchableOpacity>
          </View>

          {/* Week Classes */}
          {weekClasses.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Aulas da Semana</Text>
              <Stack gap={12}>
                {weekClasses.map((classOccurrence) => {
                  const hasCheckedIn = recentCheckIns.some(
                    (checkIn) =>
                      checkIn.class_occurrence_id === classOccurrence.id
                  );
                  return (
                    <TouchableOpacity
                      key={classOccurrence.id}
                      style={styles.classCard}
                      onPress={() =>
                        router.push(
                          `/(guardian)/classes/${classOccurrence.id}` as any
                        )
                      }
                    >
                      <View style={styles.classCardHeader}>
                        <View style={styles.classCardInfo}>
                          <Text style={styles.classCardName}>
                            {classOccurrence.classes?.name || 'Aula'}
                          </Text>
                          <View style={styles.classCardDateTime}>
                            <Text style={styles.classCardDate}>
                              {formatDate(classOccurrence.occurrence_date)} -{' '}
                              {formatTime(classOccurrence.start_time)}
                            </Text>
                          </View>
                        </View>
                        {hasCheckedIn && (
                          <View style={styles.checkInBadge}>
                            <Ionicons
                              name="checkmark-circle"
                              size={20}
                              color="#10B981"
                            />
                            <Text style={styles.checkInBadgeText}>
                              Presente
                            </Text>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </Stack>
            </View>
          )}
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
  studentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  studentBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  studentBannerInfo: {
    flex: 1,
  },
  studentBannerLabel: {
    fontSize: 12,
    color: '#6366F1',
    fontWeight: '500',
    marginBottom: 2,
  },
  studentBannerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  changeStudentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  changeStudentText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  alertsContainer: {
    gap: 12,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  alertCardError: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
  alertCardWarning: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  alertCardInfo: {
    backgroundColor: '#DBEAFE',
    borderColor: '#BFDBFE',
  },
  alertText: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    lineHeight: 20,
  },
  subscriptionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subscriptionInfo: {
    flex: 1,
  },
  subscriptionLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  subscriptionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subscriptionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  subscriptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  subscriptionPlan: {
    fontSize: 14,
    color: '#6B7280',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  nextClassCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nextClassInfo: {
    flex: 1,
  },
  nextClassName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  nextClassDateTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  nextClassDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  nextClassTime: {
    fontSize: 14,
    color: '#6B7280',
  },
  viewClassButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#6366F1',
    borderRadius: 8,
  },
  viewClassButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  emptyClassContainer: {
    alignItems: 'center',
    padding: 24,
  },
  emptyClassTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyClassDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyClassButton: {
    marginTop: 8,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginTop: 8,
  },
  section: {
    marginTop: 8,
  },
  classCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  classCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  classCardInfo: {
    flex: 1,
  },
  classCardName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  classCardDateTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  classCardDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  checkInBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  checkInBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#065F46',
  },
});
