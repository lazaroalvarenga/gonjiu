import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Screen,
  Header,
  Card,
  LoadingBar,
  EmptyState,
  Button,
} from '@gonjiu/ui';
import { useClassOccurrence } from '../../../hooks/useClassOccurrence';
import { useAllCheckIns } from '../../../hooks/useAllCheckIns';
import { Ionicons } from '@expo/vector-icons';

export default function InstructorClassDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    classOccurrence,
    loading: classLoading,
    error: classError,
  } = useClassOccurrence(id || null);
  const { checkIns, loading: checkInsLoading } = useAllCheckIns();

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Get attendance summary
  const attendanceCount = useMemo(() => {
    if (!id) return 0;

    const classCheckIns = checkIns.filter(
      (ci) => ci.class_occurrence_id === id
    );
    const uniqueStudents = new Set(classCheckIns.map((ci) => ci.profile_id));

    return uniqueStudents.size;
  }, [id, checkIns]);

  const loading = classLoading || checkInsLoading;

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes da Aula"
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

  if (classError || !classOccurrence) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes da Aula"
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar aula"
            description={classError || 'Aula não encontrada'}
          />
        </View>
      </Screen>
    );
  }

  const className = classOccurrence.classes?.name || 'Aula';

  return (
    <Screen style={styles.container}>
      <Header
        title="Detalhes da Aula"
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Class Information - Visible without scrolling */}
        <Card padding="medium" style={styles.infoCard}>
          <Text style={styles.className}>{className}</Text>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color="#6B7280" />
            <Text style={styles.infoText}>
              {formatDate(classOccurrence.occurrence_date)}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={20} color="#6B7280" />
            <Text style={styles.infoText}>
              {formatTime(classOccurrence.start_time)} -{' '}
              {formatTime(classOccurrence.end_time)}
            </Text>
          </View>
        </Card>

        {/* Attendance Status Summary - Visible without scrolling */}
        <Card padding="medium" style={styles.statusCard}>
          <Text style={styles.sectionLabel}>Presença</Text>
          <View style={styles.attendanceSummary}>
            <View style={styles.attendanceItem}>
              <Text style={styles.attendanceValue}>{attendanceCount}</Text>
              <Text style={styles.attendanceLabel}>
                {attendanceCount === 1
                  ? 'aluno confirmado'
                  : 'alunos confirmados'}
              </Text>
            </View>
          </View>
        </Card>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <Button
            title="Ver lista de alunos"
            onPress={() =>
              router.push(`/(professor)/classes/${id}/students` as any)
            }
            fullWidth
            variant="primary"
            style={styles.actionButton}
          />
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
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  className: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 16,
    color: '#6B7280',
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  attendanceSummary: {
    flexDirection: 'row',
    gap: 24,
  },
  attendanceItem: {
    flex: 1,
  },
  attendanceValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  attendanceLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  actionsContainer: {
    gap: 12,
  },
  actionButton: {
    marginBottom: 0,
  },
});
