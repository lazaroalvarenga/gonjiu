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
  Badge,
  Button,
  EmptyState,
  LoadingBar,
} from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useClassOccurrence } from '../../../hooks/useClassOccurrence';
import { useCheckIns } from '../../../hooks/useCheckIns';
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

  // Check if user has checked in
  const hasCheckedIn = useMemo(() => {
    if (!id || !checkIns) return false;
    return checkIns.some((ci) => ci.class_occurrence_id === id);
  }, [id, checkIns]);

  // Get attendance history for this class (same class_id)
  const attendanceHistory = useMemo(() => {
    if (!currentClass || !checkIns) return [];

    const currentClassId = (currentClass as any).class_id;
    if (!currentClassId) return [];

    // Get all check-ins for this class_id
    const classCheckIns = checkIns.filter((ci) => {
      return (ci.class_occurrences as any)?.class_id === currentClassId;
    });

    // Sort by date descending
    return classCheckIns
      .map((ci) => ({
        date: ci.class_occurrences?.occurrence_date || '',
        checked_in: true,
        checked_in_at: ci.checked_in_at,
      }))
      .sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 10); // Limit to last 10
  }, [currentClass, checkIns]);

  // Check if class is in the past
  const isPast = useMemo(() => {
    if (!currentClass) return false;
    const classEnd = new Date(
      `${currentClass.occurrence_date}T${currentClass.end_time}`
    );
    return classEnd < new Date();
  }, [currentClass]);

  // Check if can check in (not past, not checked in, within time window)
  const canCheckIn = useMemo(() => {
    if (!currentClass || hasCheckedIn || isPast) return false;
    const classStart = new Date(
      `${currentClass.occurrence_date}T${currentClass.start_time}`
    );
    const now = new Date();
    // Can check in 30 minutes before class starts
    const checkInWindow = new Date(classStart);
    checkInWindow.setMinutes(checkInWindow.getMinutes() - 30);
    return now >= checkInWindow;
  }, [currentClass, hasCheckedIn, isPast]);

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

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
    });
  };

  const formatCheckInTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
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
            'Check-in não permitido',
            'Sua assinatura está vencida ou cancelada. Regularize para continuar treinando.',
            [
              { text: 'Cancelar', style: 'cancel' },
              {
                text: 'Ver faturas',
                onPress: () => router.push('/(student)/invoices' as any),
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
            'Você já fez check-in nesta aula. Não é possível fazer check-in novamente.',
            [{ text: 'OK' }]
          );
        } else if (
          errorMessage.includes('horário') ||
          errorMessage.includes('time') ||
          errorMessage.includes('30 minutos')
        ) {
          Alert.alert(
            'Check-in não disponível',
            'O check-in está disponível apenas 30 minutos antes do início da aula. Aguarde até o horário permitido.',
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert('Erro', errorMessage);
        }
        return;
      }

      Alert.alert('Sucesso', 'Check-in realizado com sucesso!');
      // Refresh data
      refetch();
    } catch (err: any) {
      console.error('Check-in error:', err);
      const errorMessage = err.message || 'Não foi possível fazer o check-in';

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
          <Text style={styles.loadingText}>Carregando aula...</Text>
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
        {/* Class Info Card */}
        <Card style={styles.classInfoCard}>
          <View style={styles.classHeader}>
            <Text style={styles.className}>
              {currentClass.classes?.name || 'Aula'}
            </Text>
            {hasCheckedIn && (
              <Badge
                label="Check-in realizado"
                variant="success"
                size="small"
              />
            )}
            {isPast && !hasCheckedIn && (
              <Badge label="Aula realizada" variant="default" size="small" />
            )}
          </View>

          {currentClass.classes?.description && (
            <Text style={styles.classDescription}>
              {currentClass.classes.description}
            </Text>
          )}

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
        </Card>

        {/* Check-in Section */}
        {canCheckIn && (
          <Card style={styles.checkInCard}>
            <View style={styles.checkInHeader}>
              <Ionicons
                name="checkmark-circle-outline"
                size={24}
                color="#111827"
              />
              <Text style={styles.checkInTitle}>Fazer Check-in</Text>
            </View>
            <Text style={styles.checkInDescription}>
              Confirme sua presença nesta aula
            </Text>
            <Button
              title={checkingIn ? 'Processando...' : 'Fazer Check-in'}
              onPress={handleCheckIn}
              disabled={checkingIn}
              fullWidth
              style={styles.checkInButton}
            />
          </Card>
        )}

        {/* Check-in Status */}
        {hasCheckedIn && (
          <Card style={styles.checkedInCard}>
            <View style={styles.checkedInHeader}>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              <Text style={styles.checkedInTitle}>Check-in Realizado</Text>
            </View>
            <Text style={styles.checkedInText}>
              Você já confirmou sua presença nesta aula
            </Text>
          </Card>
        )}

        {/* Past Class Message */}
        {isPast && !hasCheckedIn && (
          <Card style={styles.pastCard}>
            <View style={styles.pastHeader}>
              <Ionicons name="time-outline" size={24} color="#6B7280" />
              <Text style={styles.pastTitle}>Aula Realizada</Text>
            </View>
            <Text style={styles.pastText}>
              Esta aula já foi realizada. Não é mais possível fazer check-in.
            </Text>
          </Card>
        )}

        {/* Attendance History */}
        {attendanceHistory.length > 0 && (
          <Card style={styles.historyCard}>
            <Text style={styles.historyTitle}>Histórico de Presenças</Text>
            <Text style={styles.historySubtitle}>
              Suas presenças nesta aula
            </Text>
            <View style={styles.historyList}>
              {attendanceHistory.map((record, index) => (
                <View key={index} style={styles.historyItem}>
                  <View style={styles.historyItemLeft}>
                    <Text style={styles.historyDate}>
                      {formatDateTime(record.date)}
                    </Text>
                    {record.checked_in_at && (
                      <Text style={styles.historyTime}>
                        Check-in às {formatCheckInTime(record.checked_in_at)}
                      </Text>
                    )}
                  </View>
                  {record.checked_in ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#10B981"
                    />
                  ) : (
                    <Ionicons name="close-circle" size={20} color="#EF4444" />
                  )}
                </View>
              ))}
            </View>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  classInfoCard: {
    gap: 16,
  },
  classHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 8,
  },
  className: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  classDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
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
  checkInCard: {
    gap: 12,
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
  },
  checkInHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkInTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  checkInDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  checkInButton: {
    marginTop: 8,
  },
  checkedInCard: {
    gap: 8,
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  checkedInHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkedInTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#166534',
  },
  checkedInText: {
    fontSize: 14,
    color: '#15803D',
    lineHeight: 20,
  },
  pastCard: {
    gap: 8,
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
  },
  pastHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pastTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  pastText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  historyCard: {
    gap: 16,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  historySubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  historyList: {
    gap: 12,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  historyItemLeft: {
    flex: 1,
  },
  historyDate: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  historyTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  navigationSection: {
    gap: 12,
    marginTop: 8,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  navButtonContent: {
    flex: 1,
    marginHorizontal: 12,
  },
  navButtonLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  navButtonDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#000000',
    borderRadius: 8,
    marginTop: 16,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
