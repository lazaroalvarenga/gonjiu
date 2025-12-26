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
} from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useStudentHome } from '../../hooks/useStudentHome';
import { useInvoices } from '../../hooks/useInvoices';
import { useProgress } from '../../hooks/useProgress';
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
  const {
    currentGraduation,
    monthlyStats,
    loading: progressLoading,
  } = useProgress();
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
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
    });
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const formatFullDate = (dateString: string): string => {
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

    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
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
    if (
      !subscription ||
      (subscription.status !== 'active' && subscription.status !== 'past_due')
    ) {
      return false;
    }

    if (hasCheckedIn(classOccurrence.id)) {
      return false;
    }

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

        if (
          errorMessage.includes('subscription') ||
          errorMessage.includes('assinatura')
        ) {
          const hasOverdue = invoices.some((inv) => inv.status === 'overdue');
          Alert.alert(
            'Confirmação não disponível',
            hasOverdue
              ? 'Há faturas vencidas. Regularize o pagamento para continuar confirmando presença nas aulas.'
              : 'Sua assinatura não está ativa. Entre em contato com a escola para regularizar.',
            [
              { text: 'Cancelar', style: 'cancel' },
              ...(hasOverdue
                ? [
                    {
                      text: 'Ver faturas',
                      onPress: () => router.push('./invoices' as any),
                    },
                  ]
                : [
                    {
                      text: 'Contatar suporte',
                      onPress: () => router.push('./support' as any),
                    },
                  ]),
            ]
          );
        } else if (
          errorMessage.includes('já') ||
          errorMessage.includes('already')
        ) {
          Alert.alert(
            'Check-in já realizado',
            'Você já fez check-in nesta aula.',
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert('Erro', errorMessage);
        }
        return;
      }

      await refetch();
      Alert.alert('Sucesso', 'Check-in realizado com sucesso!');
    } catch (err: any) {
      console.error('Check-in error:', err);
      Alert.alert('Erro', err.message || 'Erro ao fazer check-in');
    } finally {
      setCheckingIn(null);
    }
  };

  const getPaymentStatus = (): {
    text: string;
    color: string;
    urgent: boolean;
  } => {
    if (!subscription) {
      return { text: 'Sem assinatura', color: '#EF4444', urgent: true };
    }

    const overdueInvoices = invoices.filter((inv) => inv.status === 'overdue');
    if (overdueInvoices.length > 0) {
      return { text: 'Pagamento em atraso', color: '#EF4444', urgent: true };
    }

    const pendingInvoices = invoices.filter((inv) => inv.status === 'open');
    if (pendingInvoices.length > 0) {
      return { text: 'Pagamento pendente', color: '#F59E0B', urgent: false };
    }

    if (subscription.status === 'active') {
      return { text: 'Em dia', color: '#10B981', urgent: false };
    }

    if (subscription.status === 'past_due') {
      return { text: 'Assinatura em atraso', color: '#F59E0B', urgent: true };
    }

    return { text: 'Assinatura inativa', color: '#EF4444', urgent: true };
  };

  const getBeltColor = (beltColor: string): string => {
    const colors: Record<string, string> = {
      white: '#FFFFFF',
      yellow: '#FCD34D',
      orange: '#FB923C',
      green: '#4ADE80',
      blue: '#60A5FA',
      purple: '#A78BFA',
      brown: '#92400E',
      black: '#000000',
    };
    return colors[beltColor.toLowerCase()] || '#FFFFFF';
  };

  if (loading || progressLoading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#111827" />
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

  const paymentStatus = getPaymentStatus();
  const recentAttendance = recentCheckIns
    .slice(0, 5)
    .sort(
      (a, b) =>
        new Date(b.checked_in_at).getTime() -
        new Date(a.checked_in_at).getTime()
    );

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
            onPress={() => router.push('/(student)/profile' as any)}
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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Stack gap={24} style={styles.content}>
          {/* Progress Summary - Top Half */}
          <Card padding="large" style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Progresso</Text>
              <TouchableOpacity
                onPress={() => router.push('./progress')}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="chevron-forward" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {currentGraduation ? (
              <View style={styles.graduationSection}>
                <View
                  style={[
                    styles.beltCircle,
                    {
                      backgroundColor: getBeltColor(
                        currentGraduation.graduation_levels.belt_color
                      ),
                      borderWidth:
                        currentGraduation.graduation_levels.belt_color ===
                        'white'
                          ? 1
                          : 0,
                      borderColor: '#E5E7EB',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.beltText,
                      currentGraduation.graduation_levels.belt_color ===
                        'white' && styles.beltTextDark,
                    ]}
                  >
                    {currentGraduation.graduation_levels.name}
                  </Text>
                </View>
                <View style={styles.graduationInfo}>
                  <Text style={styles.graduationName}>
                    {currentGraduation.graduation_levels.name}
                  </Text>
                  <Text style={styles.graduationDate}>
                    Desde {formatDate(currentGraduation.awarded_at)}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.noGraduationSection}>
                <Text style={styles.noGraduationText}>
                  Sem graduação registrada
                </Text>
                <Text style={styles.noGraduationSubtext}>
                  Continue treinando para progredir
                </Text>
              </View>
            )}

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {monthlyStats.totalCheckIns}
                </Text>
                <Text style={styles.statLabel}>Check-ins este mês</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{monthlyStats.frequency}%</Text>
                <Text style={styles.statLabel}>Frequência</Text>
              </View>
            </View>
          </Card>

          {/* Payment Status - Visible without scrolling */}
          {paymentStatus.urgent && (
            <Card padding="medium" style={styles.restrictionCard}>
              <View style={styles.restrictionHeader}>
                <Ionicons
                  name="information-circle-outline"
                  size={24}
                  color="#F59E0B"
                />
                <View style={styles.restrictionContent}>
                  <Text style={styles.restrictionTitle}>
                    {paymentStatus.text}
                  </Text>
                  <Text style={styles.restrictionReason}>
                    {!subscription
                      ? 'Sua assinatura não está ativa. Entre em contato com a escola para regularizar.'
                      : invoices.some((inv) => inv.status === 'overdue')
                        ? 'Há faturas vencidas. Regularize o pagamento para continuar confirmando presença nas aulas.'
                        : 'Há faturas pendentes. Verifique o status das faturas.'}
                  </Text>
                  <View style={styles.restrictionActions}>
                    <TouchableOpacity
                      style={styles.restrictionActionButton}
                      onPress={() => router.push('./invoices' as any)}
                    >
                      <Text style={styles.restrictionActionText}>
                        Ver faturas
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.restrictionActionButton}
                      onPress={() => router.push('./support' as any)}
                    >
                      <Text style={styles.restrictionActionText}>
                        Contatar suporte
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Card>
          )}

          {/* Next Class */}
          {nextClass && (
            <TouchableOpacity
              onPress={() =>
                router.push(`/(student)/classes/${nextClass.id}` as any)
              }
              activeOpacity={0.7}
            >
              <Card padding="medium" style={styles.nextClassCard}>
                <View style={styles.nextClassHeader}>
                  <Text style={styles.nextClassLabel}>Próxima aula</Text>
                  {hasCheckedIn(nextClass.id) && (
                    <View style={styles.checkedInBadge}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color="#10B981"
                      />
                      <Text style={styles.checkedInText}>
                        Check-in realizado
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.nextClassName}>
                  {nextClass.classes?.name || 'Aula'}
                </Text>
                <View style={styles.nextClassDateTime}>
                  <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                  <Text style={styles.nextClassDateText}>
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
                {canCheckIn(nextClass) && !hasCheckedIn(nextClass.id) && (
                  <Button
                    title="Fazer check-in"
                    onPress={(e) => {
                      e.stopPropagation();
                      handleCheckIn(nextClass.id);
                    }}
                    disabled={checkingIn === nextClass.id}
                    fullWidth
                    style={styles.checkInButton}
                  />
                )}
              </Card>
            </TouchableOpacity>
          )}

          {/* Recent Attendance History */}
          {recentAttendance.length > 0 && (
            <Card padding="medium" style={styles.attendanceCard}>
              <View style={styles.attendanceHeader}>
                <Text style={styles.attendanceTitle}>Últimas presenças</Text>
                <TouchableOpacity
                  onPress={() => router.push('./check-ins' as any)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Text style={styles.seeAllText}>Ver todas</Text>
                </TouchableOpacity>
              </View>
              <Stack gap={12}>
                {recentAttendance.map((checkIn) => {
                  const classOcc = checkIn.class_occurrences;
                  if (!classOcc) return null;

                  return (
                    <TouchableOpacity
                      key={checkIn.id}
                      style={styles.attendanceItem}
                      onPress={() =>
                        router.push(
                          `/(student)/classes/${checkIn.class_occurrence_id}` as any
                        )
                      }
                      activeOpacity={0.7}
                    >
                      <View style={styles.attendanceItemLeft}>
                        <Text style={styles.attendanceItemName}>
                          {classOcc.classes?.name || 'Aula'}
                        </Text>
                        <Text style={styles.attendanceItemDate}>
                          {formatDate(checkIn.checked_in_at)}
                        </Text>
                      </View>
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#10B981"
                      />
                    </TouchableOpacity>
                  );
                })}
              </Stack>
            </Card>
          )}

          {/* Actions */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('./classes' as any)}
            >
              <Ionicons name="calendar-outline" size={24} color="#111827" />
              <Text style={styles.actionButtonText}>Aulas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('./invoices' as any)}
            >
              <Ionicons name="receipt-outline" size={24} color="#111827" />
              <Text style={styles.actionButtonText}>Faturas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('./progress' as any)}
            >
              <Ionicons name="trophy-outline" size={24} color="#111827" />
              <Text style={styles.actionButtonText}>Progresso</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('./profile' as any)}
            >
              <Ionicons name="person-outline" size={24} color="#111827" />
              <Text style={styles.actionButtonText}>Perfil</Text>
            </TouchableOpacity>
          </View>
        </Stack>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
  // Progress Card
  progressCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 0,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  progressTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  graduationSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  beltCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  beltText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
  },
  beltTextDark: {
    color: '#111827',
  },
  graduationInfo: {
    flex: 1,
  },
  graduationName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  graduationDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  noGraduationSection: {
    paddingVertical: 16,
    marginBottom: 24,
  },
  noGraduationText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  noGraduationSubtext: {
    fontSize: 14,
    color: '#6B7280',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E7EB',
  },
  // Status Card
  statusCard: {
    backgroundColor: '#FFFFFF',
  },
  statusCardUrgent: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  statusAction: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  statusActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  // Restriction Card
  restrictionCard: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
    borderWidth: 1,
  },
  restrictionHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  restrictionContent: {
    flex: 1,
    gap: 8,
  },
  restrictionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  restrictionReason: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  restrictionActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  restrictionActionButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  restrictionActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  // Next Class Card
  nextClassCard: {
    backgroundColor: '#FFFFFF',
  },
  nextClassHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nextClassLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  checkedInBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  checkedInText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#10B981',
  },
  nextClassName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  nextClassDateTime: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  nextClassDateText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  checkInButton: {
    marginTop: 16,
  },
  // Attendance Card
  attendanceCard: {
    backgroundColor: '#FFFFFF',
  },
  attendanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  attendanceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  attendanceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  attendanceItemLeft: {
    flex: 1,
  },
  attendanceItemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  attendanceItemDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  // Actions
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginTop: 8,
  },
});
