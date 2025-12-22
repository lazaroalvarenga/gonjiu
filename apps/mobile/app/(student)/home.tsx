import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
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
  StatCard,
} from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useStudentHome } from '../../hooks/useStudentHome';
import { useInvoices } from '../../hooks/useInvoices';
import { useNetworkStatusIndicator } from '../../src/hooks/useNetworkStatus';
import { Ionicons } from '@expo/vector-icons';

export default function StudentHomeScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const {
    subscription,
    nextClass,
    weekClasses,
    recentCheckIns,
    loading,
    error,
    refetch,
  } = useStudentHome();
  const { invoices } = useInvoices();
  const { OfflineBanner } = useNetworkStatusIndicator();
  const [checkingIn, setCheckingIn] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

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

  const hasCheckedIn = (classOccurrenceId: string): boolean => {
    return recentCheckIns.some(
      (checkIn) => checkIn.class_occurrence_id === classOccurrenceId
    );
  };

  const canCheckIn = (classOccurrence: (typeof weekClasses)[0]): boolean => {
    // Check if subscription is active
    if (
      !subscription ||
      (subscription.status !== 'active' && subscription.status !== 'past_due')
    ) {
      return false;
    }

    // Check if already checked in
    if (hasCheckedIn(classOccurrence.id)) {
      return false;
    }

    // Check if class hasn't started yet (allow check-in up to 1 hour before)
    const now = new Date();
    const classDateTime = new Date(
      `${classOccurrence.occurrence_date}T${classOccurrence.start_time}`
    );
    const oneHourBefore = new Date(classDateTime.getTime() - 60 * 60 * 1000);

    return now >= oneHourBefore && now <= classDateTime;
  };

  const handleCheckIn = async (classOccurrenceId: string) => {
    setCheckingIn(classOccurrenceId);
    try {
      const AsyncStorage = (
        await import('@react-native-async-storage/async-storage')
      ).default;
      const sessionData = await AsyncStorage.getItem('@gonjiu:session');
      if (!sessionData) {
        throw new Error('Sessão não encontrada');
      }
      const session = JSON.parse(sessionData);
      const accessToken = session.accessToken;

      const API_URL =
        process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${API_URL}/check-ins`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          class_occurrence_id: classOccurrenceId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || 'Erro ao fazer check-in';

        // Handle specific error cases
        if (
          errorMessage.includes('subscription') ||
          errorMessage.includes('assinatura')
        ) {
          Alert.alert(
            'Check-in não permitido',
            'Sua assinatura está vencida ou cancelada. Regularize para continuar treinando.',
            [
              { text: 'Cancelar', style: 'cancel' },
              {
                text: 'Ver faturas',
                onPress: () => router.push('./invoices' as any),
              },
            ]
          );
        } else if (
          errorMessage.includes('já') ||
          errorMessage.includes('already') ||
          errorMessage.includes('duplicate')
        ) {
          Alert.alert(
            'Check-in já realizado',
            'Você já fez check-in nesta aula.',
            [{ text: 'OK' }]
          );
        } else if (
          errorMessage.includes('horário') ||
          errorMessage.includes('time') ||
          errorMessage.includes('30 minutos')
        ) {
          Alert.alert(
            'Check-in não disponível',
            'O check-in está disponível apenas 30 minutos antes do início da aula.',
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert('Erro', errorMessage);
        }
        return;
      }

      // Refresh data
      await refetch();
      Alert.alert('Sucesso', 'Check-in realizado com sucesso!');
    } catch (err: any) {
      console.error('Check-in error:', err);
      const errorMessage = err.message || 'Erro ao fazer check-in';

      if (errorMessage.includes('Network') || errorMessage.includes('fetch')) {
        Alert.alert(
          'Sem conexão',
          'Verifique sua conexão com a internet e tente novamente.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Erro', errorMessage);
      }
    } finally {
      setCheckingIn(null);
    }
  };

  const getSubscriptionStatusText = (): string => {
    if (!subscription) return 'Erro: Sem assinatura'; // Estado inválido - aluno sempre deve ter assinatura
    if (subscription.status === 'active') return 'Assinatura ativa';
    if (subscription.status === 'past_due') return 'Assinatura em atraso';
    return 'Assinatura inativa';
  };

  const getSubscriptionStatusColor = (): string => {
    if (!subscription) return '#EF4444'; // Vermelho para indicar erro
    if (subscription.status === 'active') return '#10B981';
    if (subscription.status === 'past_due') return '#F59E0B';
    return '#EF4444';
  };

  // Mock data for stats - will be replaced with real data later
  const mockStats = {
    monthlyCheckIns: recentCheckIns.length, // This week's check-ins as mock
    monthlyFrequency:
      Math.round((recentCheckIns.length / weekClasses.length) * 100) || 0,
    totalClasses: weekClasses.length,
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
      message:
        'Sua assinatura foi cancelada. Entre em contato com a escola para reativar.',
      action: () => router.push('./invoices' as any),
    });
  }

  // Add alert for overdue subscription
  if (subscription?.status === 'past_due') {
    mockAlerts.push({
      id: 'overdue',
      type: 'warning',
      message:
        'Sua assinatura está em atraso. Regularize para continuar treinando.',
      action: () => router.push('./invoices' as any),
    });
  }

  // Add alert for no subscription - ESTADO INVÁLIDO
  // Um aluno sempre deve ter uma assinatura vinculada
  if (!subscription) {
    mockAlerts.push({
      id: 'no-subscription',
      type: 'error',
      message:
        'Erro: Você não possui uma assinatura vinculada. Entre em contato com a administração da escola.',
    });
  }

  // Add alert for overdue invoices (débitos)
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
      message: `Você possui ${overdueInvoices.length} fatura(s) vencida(s) totalizando ${totalFormatted}. Regularize para continuar treinando.`,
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
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
        right={
          <TouchableOpacity
            onPress={() => router.push('/(student)/profile/edit')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Avatar
              src={avatarUrl || undefined}
              name={user?.full_name || user?.email || ''}
              size="small"
            />
          </TouchableOpacity>
        }
      />
      {OfflineBanner}
      <LoadingBar visible={loading} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <Stack gap={24} style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.greeting}>
              Olá, {user?.full_name?.split(' ')[0] || 'Aluno'}! 👋
            </Text>
            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: getSubscriptionStatusColor() },
                ]}
              />
              <Text style={styles.statusText}>
                {getSubscriptionStatusText()}
              </Text>
            </View>
          </View>

          {/* Next Class Card */}
          {nextClass &&
            (() => {
              const classDateTime = new Date(
                `${nextClass.occurrence_date}T${nextClass.start_time}`
              );
              const now = new Date();
              const hoursUntilClass =
                (classDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
              const isToday = hoursUntilClass < 24 && hoursUntilClass > 0;
              const isSoon = isToday && hoursUntilClass < 3;

              return (
                <View
                  style={[
                    styles.nextClassCard,
                    isSoon && styles.nextClassCardUrgent,
                  ]}
                >
                  <View style={styles.nextClassHeader}>
                    <Text style={styles.nextClassLabel}>Próxima aula</Text>
                    {isSoon && (
                      <View style={styles.urgentBadge}>
                        <Ionicons name="time" size={12} color="#EF4444" />
                        <Text style={styles.urgentText}>Em breve</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.nextClassName}>
                    {nextClass.classes?.name || 'Aula'}
                  </Text>
                  <View style={styles.nextClassDateTime}>
                    <Ionicons
                      name="calendar-outline"
                      size={16}
                      color="#6B7280"
                    />
                    <Text style={styles.nextClassDateText}>
                      {formatDate(nextClass.occurrence_date)},{' '}
                      {formatFullDate(nextClass.occurrence_date)}
                    </Text>
                  </View>
                  <View style={styles.nextClassDateTime}>
                    <Ionicons name="time-outline" size={16} color="#6B7280" />
                    <Text style={styles.nextClassDateText}>
                      {formatTime(nextClass.start_time)} -{' '}
                      {formatTime(nextClass.end_time)}
                    </Text>
                  </View>
                  {isToday && !hasCheckedIn(nextClass.id) && (
                    <Text style={styles.checkInReminder}>
                      💡 Lembre-se de fazer check-in 30 minutos antes
                    </Text>
                  )}
                  {canCheckIn(nextClass) && (
                    <Button
                      title="Fazer check-in"
                      onPress={() => handleCheckIn(nextClass.id)}
                      disabled={checkingIn === nextClass.id}
                      fullWidth
                      style={styles.checkInButton}
                    />
                  )}
                  {hasCheckedIn(nextClass.id) && (
                    <View style={styles.checkedInBadge}>
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#10B981"
                      />
                      <Text style={styles.checkedInText}>
                        Check-in realizado
                      </Text>
                    </View>
                  )}
                </View>
              );
            })()}

          {!nextClass && weekClasses.length === 0 && (
            <Card style={styles.emptyClassCard}>
              <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyClassTitle}>
                Nenhuma aula esta semana
              </Text>
              <Text style={styles.emptyClassDescription}>
                Navegue para a próxima semana para ver as aulas disponíveis.
              </Text>
              <Button
                title="Ver todas as aulas"
                onPress={() => router.push('./classes' as any)}
                variant="secondary"
                style={styles.emptyClassButton}
              />
            </Card>
          )}

          {/* Alerts/Notifications */}
          {mockAlerts.length > 0 && (
            <View style={styles.alertsContainer}>
              {mockAlerts.map((alert) => (
                <Card
                  key={alert.id}
                  variant="outlined"
                  style={
                    [
                      styles.alertCard,
                      alert.type === 'warning' ? styles.alertWarning : null,
                      alert.type === 'error' ? styles.alertError : null,
                    ].filter(Boolean) as any
                  }
                >
                  <View style={styles.alertContent}>
                    <Ionicons
                      name={
                        alert.type === 'warning'
                          ? 'warning-outline'
                          : alert.type === 'error'
                            ? 'close-circle-outline'
                            : 'information-circle-outline'
                      }
                      size={20}
                      color={
                        alert.type === 'warning'
                          ? '#F59E0B'
                          : alert.type === 'error'
                            ? '#EF4444'
                            : '#3B82F6'
                      }
                    />
                    <Text
                      style={[
                        styles.alertText,
                        alert.type === 'warning' && styles.alertTextWarning,
                        alert.type === 'error' && styles.alertTextError,
                      ]}
                    >
                      {alert.message}
                    </Text>
                  </View>
                  {alert.action && (
                    <TouchableOpacity
                      onPress={alert.action}
                      style={styles.alertAction}
                    >
                      <Text style={styles.alertActionText}>Ver</Text>
                    </TouchableOpacity>
                  )}
                </Card>
              ))}
            </View>
          )}

          {/* Quick Stats */}
          <View style={styles.statsContainer}>
            <StatCard
              value={mockStats.monthlyCheckIns}
              label="Check-ins esta semana"
              icon={
                <Ionicons
                  name="checkmark-circle-outline"
                  size={24}
                  color="#6366F1"
                />
              }
            />
            <StatCard
              value={`${mockStats.monthlyFrequency}%`}
              label="Frequência"
              icon={
                <Ionicons
                  name="trending-up-outline"
                  size={24}
                  color="#10B981"
                />
              }
            />
            <StatCard
              value={mockStats.totalClasses}
              label="Aulas esta semana"
              icon={
                <Ionicons name="calendar-outline" size={24} color="#F59E0B" />
              }
            />
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('./invoices')}
            >
              <Ionicons name="receipt-outline" size={24} color="#000000" />
              <Text style={styles.quickActionText}>Faturas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('./classes')}
            >
              <Ionicons name="calendar-outline" size={24} color="#000000" />
              <Text style={styles.quickActionText}>Aulas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('./progress')}
            >
              <Ionicons name="trophy-outline" size={24} color="#000000" />
              <Text style={styles.quickActionText}>Progresso</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('./check-ins')}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={24}
                color="#000000"
              />
              <Text style={styles.quickActionText}>Check-ins</Text>
            </TouchableOpacity>
          </View>

          {/* Week Classes */}
          {weekClasses.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Aulas da semana</Text>
              <Stack gap={12}>
                {weekClasses.map((classOcc) => {
                  const checkedIn = hasCheckedIn(classOcc.id);
                  const canCheck = canCheckIn(classOcc);
                  const isPast =
                    new Date(
                      `${classOcc.occurrence_date}T${classOcc.end_time}`
                    ) < new Date();

                  return (
                    <View key={classOcc.id} style={styles.classCard}>
                      <View style={styles.classCardHeader}>
                        <View style={styles.classCardLeft}>
                          <Text style={styles.classCardName}>
                            {classOcc.classes?.name || 'Aula'}
                          </Text>
                          <View style={styles.classCardDateTime}>
                            <Text style={styles.classCardDate}>
                              {formatDate(classOcc.occurrence_date)},{' '}
                              {formatFullDate(classOcc.occurrence_date)}
                            </Text>
                            <Text style={styles.classCardTime}>
                              {formatTime(classOcc.start_time)} -{' '}
                              {formatTime(classOcc.end_time)}
                            </Text>
                          </View>
                        </View>
                        {checkedIn && (
                          <Ionicons
                            name="checkmark-circle"
                            size={24}
                            color="#10B981"
                          />
                        )}
                      </View>
                      {canCheck && !checkedIn && !isPast && (
                        <Button
                          title="Check-in"
                          onPress={() => handleCheckIn(classOcc.id)}
                          disabled={checkingIn === classOcc.id}
                          variant="secondary"
                          style={styles.classCheckInButton}
                        />
                      )}
                      {isPast && !checkedIn && (
                        <Text style={styles.classPastText}>
                          Aula já realizada
                        </Text>
                      )}
                    </View>
                  );
                })}
              </Stack>
            </View>
          )}

          {weekClasses.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyStateText}>
                Nenhuma aula esta semana
              </Text>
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
    marginBottom: 24,
    textAlign: 'center',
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
  header: {
    marginBottom: 8,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  nextClassCard: {
    backgroundColor: '#000000',
    borderRadius: 16,
    padding: 20,
    marginBottom: 8,
  },
  nextClassLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  nextClassName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  nextClassDateTime: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  nextClassDateText: {
    fontSize: 16,
    color: '#D1D5DB',
    marginLeft: 8,
  },
  checkInButton: {
    marginTop: 20,
  },
  checkedInBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  checkedInText: {
    fontSize: 14,
    color: '#10B981',
    marginLeft: 8,
    fontWeight: '500',
  },
  nextClassHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  nextClassCardUrgent: {
    borderColor: '#EF4444',
    borderWidth: 2,
  },
  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  urgentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#EF4444',
  },
  checkInReminder: {
    fontSize: 12,
    color: '#F59E0B',
    marginTop: 12,
    fontStyle: 'italic',
  },
  emptyClassCard: {
    alignItems: 'center',
    padding: 32,
    gap: 16,
  },
  emptyClassTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  emptyClassDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 8,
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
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
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  classCardLeft: {
    flex: 1,
  },
  classCardName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  classCardDateTime: {
    gap: 4,
  },
  classCardDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  classCardTime: {
    fontSize: 14,
    color: '#6B7280',
  },
  classCheckInButton: {
    marginTop: 8,
  },
  classPastText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 48,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 16,
  },
  alertsContainer: {
    gap: 12,
  },
  alertCard: {
    padding: 16,
  },
  alertWarning: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
  },
  alertError: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    flex: 1,
  },
  alertText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
    lineHeight: 20,
  },
  alertTextWarning: {
    color: '#92400E',
  },
  alertTextError: {
    color: '#991B1B',
  },
  alertAction: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  alertActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
});
