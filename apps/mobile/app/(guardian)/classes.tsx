import React, { useState, useMemo, useEffect } from 'react';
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
  Header,
  Card,
  Badge,
  EmptyState,
  LoadingBar,
} from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useGuardianClasses } from '../../hooks/useGuardianClasses';
import { useGuardianCheckIns } from '../../hooks/useGuardianCheckIns';
import { useStudentContext } from '../../contexts/StudentContext';
import { Ionicons } from '@expo/vector-icons';

export default function GuardianClassesScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();
  const [selectedWeek, setSelectedWeek] = useState(0);

  // Redirect if no student selected
  useEffect(() => {
    if (!selectedStudent) {
      router.replace('/(guardian)/select-student');
    }
  }, [selectedStudent, router]);

  if (!selectedStudent) {
    return null;
  }

  // Calculate week dates
  const { weekStart, weekEnd, startDateStr, endDateStr } = useMemo(() => {
    const today = new Date();
    const currentWeekStart = new Date(today);
    currentWeekStart.setDate(today.getDate() - today.getDay()); // Sunday
    const calculatedWeekStart = new Date(currentWeekStart);
    calculatedWeekStart.setDate(currentWeekStart.getDate() + selectedWeek * 7);
    const calculatedWeekEnd = new Date(calculatedWeekStart);
    calculatedWeekEnd.setDate(calculatedWeekStart.getDate() + 6);

    const startDateStr = calculatedWeekStart.toISOString().split('T')[0];
    const endDateStr = calculatedWeekEnd.toISOString().split('T')[0];

    return {
      weekStart: calculatedWeekStart,
      weekEnd: calculatedWeekEnd,
      startDateStr,
      endDateStr,
    };
  }, [selectedWeek]);

  // Fetch classes for the selected week
  const {
    classes,
    loading: classesLoading,
    error: classesError,
    refetch,
  } = useGuardianClasses(startDateStr, endDateStr);

  // Fetch check-ins to know which classes have check-in
  const { checkIns } = useGuardianCheckIns();

  // Get list of class occurrence IDs that have check-in
  const checkedInClassIds = useMemo(() => {
    return new Set(checkIns.map((ci) => ci.class_occurrence_id));
  }, [checkIns]);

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

  const formatFullDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long',
    });
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const hasCheckedIn = (classOccurrenceId: string): boolean => {
    return checkedInClassIds.has(classOccurrenceId);
  };

  const isPast = (dateString: string, endTime: string): boolean => {
    const classEnd = new Date(`${dateString}T${endTime}`);
    return classEnd < new Date();
  };

  // Group classes by date
  const groupedClasses = useMemo(() => {
    const grouped: Record<string, typeof classes> = {};
    classes.forEach((classItem) => {
      const date = classItem.occurrence_date;
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(classItem);
    });
    return grouped;
  }, [classes]);

  const sortedDates = useMemo(() => {
    return Object.keys(groupedClasses).sort();
  }, [groupedClasses]);

  const formatWeekRange = () => {
    return `${weekStart.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
    })} - ${weekEnd.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
    })}`;
  };

  if (classesLoading) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Aulas - ${selectedStudent.full_name}`}
          showBackButton
          onBackPress={() => router.back()}
        />
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
          <Text style={styles.loadingText}>Carregando aulas...</Text>
        </View>
      </Screen>
    );
  }

  if (classesError && classes.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Aulas - ${selectedStudent.full_name}`}
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar aulas"
            description={classesError}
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
        title={`Aulas - ${selectedStudent.full_name}`}
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Student Context Banner */}
        <View style={styles.studentBanner}>
          <View style={styles.studentBannerContent}>
            <Text style={styles.studentBannerLabel}>Visualizando</Text>
            <Text style={styles.studentBannerName}>
              {selectedStudent.full_name}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(guardian)/select-student' as any)}
            style={styles.changeStudentButton}
          >
            <Ionicons name="swap-horizontal" size={16} color="#6366F1" />
            <Text style={styles.changeStudentText}>Trocar</Text>
          </TouchableOpacity>
        </View>

        {/* Week Navigation */}
        <View style={styles.weekNavigation}>
          <TouchableOpacity
            style={styles.weekNavButton}
            onPress={() => setSelectedWeek(selectedWeek - 1)}
          >
            <Ionicons name="chevron-back" size={20} color="#111827" />
          </TouchableOpacity>
          <View style={styles.weekInfo}>
            <Text style={styles.weekText}>{formatWeekRange()}</Text>
            {selectedWeek !== 0 && (
              <TouchableOpacity
                onPress={() => setSelectedWeek(0)}
                style={styles.todayButton}
              >
                <Text style={styles.todayButtonText}>Hoje</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={styles.weekNavButton}
            onPress={() => setSelectedWeek(selectedWeek + 1)}
          >
            <Ionicons name="chevron-forward" size={20} color="#111827" />
          </TouchableOpacity>
        </View>

        {sortedDates.length === 0 ? (
          <EmptyState
            icon={
              <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
            }
            title="Nenhuma aula agendada"
            description="Não há aulas agendadas para este período."
          />
        ) : (
          sortedDates.map((date) => (
            <View key={date} style={styles.dateSection}>
              <View style={styles.dateHeader}>
                <Text style={styles.dateLabel}>{formatDate(date)}</Text>
                <Text style={styles.dateFull}>{formatFullDate(date)}</Text>
              </View>

              {groupedClasses[date].map((classItem) => {
                const checkedIn = hasCheckedIn(classItem.id);
                const past = isPast(
                  classItem.occurrence_date,
                  classItem.end_time
                );

                return (
                  <TouchableOpacity
                    key={classItem.id}
                    onPress={() =>
                      router.push(`/(guardian)/classes/${classItem.id}` as any)
                    }
                    activeOpacity={0.7}
                  >
                    <Card style={styles.classCard}>
                      <View style={styles.classHeader}>
                        <View style={styles.classInfo}>
                          <View style={styles.classNameRow}>
                            <Text style={styles.className}>
                              {classItem.classes?.name || 'Aula'}
                            </Text>
                            {checkedIn && (
                              <Badge
                                label="Check-in"
                                variant="success"
                                size="small"
                              />
                            )}
                            {past && !checkedIn && (
                              <Badge
                                label="Realizada"
                                variant="default"
                                size="small"
                              />
                            )}
                          </View>
                          {classItem.classes?.description && (
                            <Text style={styles.classDescription}>
                              {classItem.classes.description}
                            </Text>
                          )}
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={20}
                          color="#9CA3AF"
                        />
                      </View>

                      <View style={styles.classTime}>
                        <Ionicons
                          name="time-outline"
                          size={16}
                          color="#6B7280"
                        />
                        <Text style={styles.timeText}>
                          {formatTime(classItem.start_time)} -{' '}
                          {formatTime(classItem.end_time)}
                        </Text>
                      </View>
                    </Card>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))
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
    gap: 24,
  },
  studentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  studentBannerContent: {
    flex: 1,
  },
  studentBannerLabel: {
    fontSize: 12,
    color: '#6366F1',
    fontWeight: '500',
    marginBottom: 2,
  },
  studentBannerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  changeStudentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  changeStudentText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6366F1',
  },
  weekNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  weekNavButton: {
    padding: 8,
  },
  weekInfo: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  weekText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  todayButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  todayButtonText: {
    fontSize: 12,
    color: '#6366F1',
    fontWeight: '600',
  },
  dateSection: {
    marginBottom: 24,
  },
  dateHeader: {
    marginBottom: 12,
  },
  dateLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  dateFull: {
    fontSize: 14,
    color: '#6B7280',
  },
  classCard: {
    marginBottom: 12,
  },
  classNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  classHeader: {
    marginBottom: 12,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  classDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  classTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: 14,
    color: '#6B7280',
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
});
