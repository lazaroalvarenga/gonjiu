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
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Screen,
  Header,
  Card,
  Button,
  EmptyState,
  LoadingBar,
} from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useClassOccurrence } from '../../../hooks/useClassOccurrence';
import { useCheckIns } from '../../../hooks/useCheckIns';
import { useStudentHome } from '../../../hooks/useStudentHome';
import { useInvoices } from '../../../hooks/useInvoices';
import { Ionicons } from '@expo/vector-icons';

export default function ClassDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const [checkingIn, setCheckingIn] = useState(false);

  // Fetch current class occurrence
  const {
    classOccurrence: currentClass,
    loading,
    error,
    refetch,
  } = useClassOccurrence(id || null);

  // Fetch check-ins to check if user has checked in
  const { checkIns } = useCheckIns();
  const { subscription } = useStudentHome();
  const { invoices } = useInvoices();

  // Check if subscription is blocking access
  const isSubscriptionBlocking = useMemo(() => {
    if (!subscription) return true;
    if (
      subscription.status === 'active' ||
      subscription.status === 'past_due'
    ) {
      return false;
    }
    return true;
  }, [subscription]);

  // Check if there are overdue invoices
  const hasOverdueInvoices = useMemo(() => {
    return invoices.some((inv) => inv.status === 'overdue');
  }, [invoices]);

  // Check if user has checked in
  const hasCheckedIn = useMemo(() => {
    if (!id || !checkIns) return false;
    return checkIns.some((ci) => ci.class_occurrence_id === id);
  }, [id, checkIns]);

  // Check if class is in the past
  const isPast = useMemo(() => {
    if (!currentClass) return false;
    const classEnd = new Date(
      `${currentClass.occurrence_date}T${currentClass.end_time}`
    );
    return classEnd < new Date();
  }, [currentClass]);

  // Check if can check in (not past, not checked in, 2 days before class, subscription active)
  const canCheckIn = useMemo(() => {
    if (!currentClass || hasCheckedIn || isPast || isSubscriptionBlocking) {
      return false;
    }
    const classDate = new Date(currentClass.occurrence_date);
    classDate.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    // Can check in 2 days before class date
    const checkInWindow = new Date(classDate);
    checkInWindow.setDate(checkInWindow.getDate() - 2);
    return now >= checkInWindow;
  }, [currentClass, hasCheckedIn, isPast, isSubscriptionBlocking]);

  // Determine check-in status
  const checkInStatus = useMemo(() => {
    if (hasCheckedIn) return 'completed';
    if (isPast) return 'unavailable';
    if (canCheckIn) return 'available';
    return 'unavailable';
  }, [hasCheckedIn, isPast, canCheckIn]);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const handleCheckIn = async () => {
    if (!currentClass) return;

    setCheckingIn(true);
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
          class_occurrence_id: currentClass.id,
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
            'Confirmação não disponível',
            hasOverdueInvoices
              ? 'Há faturas vencidas. Regularize o pagamento para continuar confirmando presença nas aulas.'
              : 'Sua assinatura não está ativa. Entre em contato com a escola para regularizar.',
            [
              { text: 'Cancelar', style: 'cancel' },
              ...(hasOverdueInvoices
                ? [
                    {
                      text: 'Ver faturas',
                      onPress: () => router.push('/(student)/invoices' as any),
                    },
                  ]
                : [
                    {
                      text: 'Contatar suporte',
                      onPress: () => router.push('/(student)/support' as any),
                    },
                  ]),
            ]
          );
        } else if (
          errorMessage.includes('já') ||
          errorMessage.includes('already') ||
          errorMessage.includes('duplicate')
        ) {
          Alert.alert(
            'Presença já confirmada',
            'Você já confirmou sua presença nesta aula.',
            [{ text: 'OK' }]
          );
        } else if (
          errorMessage.includes('horário') ||
          errorMessage.includes('time') ||
          errorMessage.includes('2 dias') ||
          errorMessage.includes('dias')
        ) {
          Alert.alert(
            'Reserva não disponível',
            'A confirmação de presença está disponível a partir de 2 dias antes da aula.',
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert('Erro', errorMessage);
        }
        return;
      }

      Alert.alert('Sucesso', 'Presença confirmada com sucesso!');
      // Refresh data
      refetch();
    } catch (err: any) {
      console.error('Check-in error:', err);
      const errorMessage = err.message || 'Não foi possível confirmar presença';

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
      setCheckingIn(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return '#10B981';
      case 'completed':
        return '#10B981';
      case 'unavailable':
        return '#6B7280';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available':
        return 'Disponível';
      case 'completed':
        return 'Concluído';
      case 'unavailable':
        return 'Indisponível';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes da Aula"
          showBackButton
          onBackPress={() => router.back()}
          showAvatar
          avatarProps={{
            src: avatarUrl || undefined,
            name: user?.full_name || user?.email || '',
          }}
        />
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
        </View>
      </Screen>
    );
  }

  if (error || !currentClass) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes da Aula"
          showBackButton
          onBackPress={() => router.back()}
          showAvatar
          avatarProps={{
            src: avatarUrl || undefined,
            name: user?.full_name || user?.email || '',
          }}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Aula não encontrada"
            description={error || 'A aula solicitada não foi encontrada.'}
          />
          <TouchableOpacity style={styles.retryButton} onPress={refetch}>
            <Text style={styles.retryButtonText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title="Detalhes da Aula"
        showBackButton
        onBackPress={() => router.back()}
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Status Badge - Visible without scrolling */}
        <View style={styles.statusSection}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(checkInStatus) },
            ]}
          >
            <Text style={styles.statusText}>
              {getStatusText(checkInStatus)}
            </Text>
          </View>
        </View>

        {/* Class Information */}
        <Card style={styles.infoCard}>
          <Text style={styles.className}>
            {currentClass.classes?.name || 'Aula'}
          </Text>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color="#6B7280" />
            <Text style={styles.infoText}>
              {formatDate(currentClass.occurrence_date)}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={20} color="#6B7280" />
            <Text style={styles.infoText}>
              {formatTime(currentClass.start_time)} -{' '}
              {formatTime(currentClass.end_time)}
            </Text>
          </View>

          {/* Instructor - if available in future */}
          {/* For now, we'll skip this as it's not in the current schema */}
        </Card>

        {/* Primary Action */}
        {checkInStatus === 'available' && (
          <View style={styles.actionSection}>
            <Button
              title={checkingIn ? 'Processando...' : 'Confirmar presença'}
              onPress={handleCheckIn}
              disabled={checkingIn}
              fullWidth
            />
          </View>
        )}

        {checkInStatus === 'completed' && (
          <Card style={styles.completedCard}>
            <View style={styles.completedHeader}>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              <Text style={styles.completedText}>Presença confirmada</Text>
            </View>
          </Card>
        )}

        {/* Access Restriction - Subscription Blocking */}
        {isSubscriptionBlocking && !isPast && (
          <Card style={styles.restrictionCard}>
            <View style={styles.restrictionHeader}>
              <Ionicons
                name="information-circle-outline"
                size={24}
                color="#F59E0B"
              />
              <View style={styles.restrictionContent}>
                <Text style={styles.restrictionTitle}>
                  Confirmação não disponível
                </Text>
                <Text style={styles.restrictionReason}>
                  {hasOverdueInvoices
                    ? 'Há faturas vencidas. Regularize o pagamento para continuar confirmando presença nas aulas.'
                    : 'Sua assinatura não está ativa. Entre em contato com a escola para regularizar.'}
                </Text>
                <View style={styles.restrictionActions}>
                  {hasOverdueInvoices && (
                    <TouchableOpacity
                      style={styles.restrictionActionButton}
                      onPress={() => router.push('/(student)/invoices' as any)}
                    >
                      <Text style={styles.restrictionActionText}>
                        Ver faturas
                      </Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={styles.restrictionActionButton}
                    onPress={() => router.push('/(student)/support' as any)}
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

        {checkInStatus === 'unavailable' &&
          !isPast &&
          !isSubscriptionBlocking && (
            <Card style={styles.unavailableCard}>
              <Text style={styles.unavailableText}>
                Confirmação de presença disponível a partir de 2 dias antes da
                aula
              </Text>
            </Card>
          )}

        {checkInStatus === 'unavailable' && isPast && (
          <Card style={styles.unavailableCard}>
            <Text style={styles.unavailableText}>
              Esta aula já foi realizada
            </Text>
          </Card>
        )}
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
    gap: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 24,
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#000000',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  statusSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  infoCard: {
    gap: 16,
  },
  className: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  infoText: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  actionSection: {
    marginTop: 8,
  },
  completedCard: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  completedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  completedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#166534',
  },
  unavailableCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  unavailableText: {
    fontSize: 14,
    color: '#6B7280',
  },
  restrictionCard: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
    borderWidth: 1,
    padding: 16,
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
});
