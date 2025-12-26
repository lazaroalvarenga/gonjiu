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
import { Screen, Header, Card, EmptyState, LoadingBar } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useGuardianCheckIns } from '../../hooks/useGuardianCheckIns';
import { useStudentContext } from '../../contexts/StudentContext';
import { Ionicons } from '@expo/vector-icons';

type PeriodFilter = 'all' | 'week' | 'month' | '3months' | '6months' | 'year';

export default function GuardianCheckInsScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const { checkIns, loading, error, refetch } = useGuardianCheckIns();

  // Redirect if no student selected
  useEffect(() => {
    if (!selectedStudent) {
      router.replace('/(guardian)/select-student');
    }
  }, [selectedStudent, router]);

  if (!selectedStudent) {
    return null;
  }

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatWeekRange = (startDate: Date, endDate: Date): string => {
    const start = startDate.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
    });
    const end = endDate.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
      year:
        startDate.getFullYear() !== endDate.getFullYear()
          ? 'numeric'
          : undefined,
    });
    return `${start} - ${end}`;
  };

  const formatMonthYear = (date: Date): string => {
    return date.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric',
    });
  };

  // Filter check-ins by period
  const filteredCheckIns = useMemo(() => {
    const now = new Date();
    let cutoffDate = new Date(0); // All time

    switch (periodFilter) {
      case 'week':
        cutoffDate = new Date(now);
        cutoffDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        cutoffDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case '3months':
        cutoffDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        break;
      case '6months':
        cutoffDate = new Date(now.getFullYear(), now.getMonth() - 6, 1);
        break;
      case 'year':
        cutoffDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    return checkIns.filter((checkIn) => {
      const checkInDate = new Date(checkIn.checked_in_at);
      return checkInDate >= cutoffDate;
    });
  }, [checkIns, periodFilter]);

  // Group check-ins by week or month for visual continuity
  const groupedCheckIns = useMemo(() => {
    if (
      periodFilter === 'all' ||
      periodFilter === '3months' ||
      periodFilter === '6months' ||
      periodFilter === 'year'
    ) {
      // Group by month
      const grouped: Record<string, typeof filteredCheckIns> = {};

      filteredCheckIns.forEach((checkIn) => {
        const date = new Date(checkIn.checked_in_at);
        const monthKey = formatMonthYear(date);
        if (!grouped[monthKey]) {
          grouped[monthKey] = [];
        }
        grouped[monthKey].push(checkIn);
      });

      // Sort months (most recent first)
      const sortedMonths = Object.keys(grouped).sort((a, b) => {
        const dateA = new Date(a);
        const dateB = new Date(b);
        return dateB.getTime() - dateA.getTime();
      });

      return sortedMonths.map((month) => ({
        period: month,
        type: 'month' as const,
        checkIns: grouped[month].sort(
          (a, b) =>
            new Date(b.checked_in_at).getTime() -
            new Date(a.checked_in_at).getTime()
        ),
      }));
    } else {
      // Group by week
      const grouped: Record<string, typeof filteredCheckIns> = {};

      filteredCheckIns.forEach((checkIn) => {
        const date = new Date(checkIn.checked_in_at);
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay()); // Sunday
        weekStart.setHours(0, 0, 0, 0);

        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);

        const weekKey = formatWeekRange(weekStart, weekEnd);
        if (!grouped[weekKey]) {
          grouped[weekKey] = [];
        }
        grouped[weekKey].push(checkIn);
      });

      // Sort weeks (most recent first)
      const sortedWeeks = Object.keys(grouped).sort((a, b) => {
        // Extract start date from week range
        const dateA = new Date(a.split(' - ')[0]);
        const dateB = new Date(b.split(' - ')[0]);
        return dateB.getTime() - dateA.getTime();
      });

      return sortedWeeks.map((week) => ({
        period: week,
        type: 'week' as const,
        checkIns: grouped[week].sort(
          (a, b) =>
            new Date(b.checked_in_at).getTime() -
            new Date(a.checked_in_at).getTime()
        ),
      }));
    }
  }, [filteredCheckIns, periodFilter]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Presença - ${selectedStudent.full_name}`}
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

  if (error && checkIns.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Presença - ${selectedStudent.full_name}`}
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar presenças"
            description={error}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title={`Presença - ${selectedStudent.full_name}`}
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Period Filter */}
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {(
              [
                'all',
                'week',
                'month',
                '3months',
                '6months',
                'year',
              ] as PeriodFilter[]
            ).map((period) => {
              const labels: Record<PeriodFilter, string> = {
                all: 'Todo período',
                week: 'Esta semana',
                month: 'Este mês',
                '3months': '3 meses',
                '6months': '6 meses',
                year: 'Este ano',
              };

              return (
                <TouchableOpacity
                  key={period}
                  style={[
                    styles.filterButton,
                    periodFilter === period && styles.filterButtonActive,
                  ]}
                  onPress={() => setPeriodFilter(period)}
                >
                  <Text
                    style={[
                      styles.filterButtonText,
                      periodFilter === period && styles.filterButtonTextActive,
                    ]}
                  >
                    {labels[period]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Attendance List */}
        {groupedCheckIns.length === 0 ? (
          <Card padding="large" style={styles.emptyCard}>
            <EmptyState
              icon={
                <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
              }
              title="Nenhuma presença registrada"
              description="O histórico de presenças aparecerá aqui quando houver dados."
            />
          </Card>
        ) : (
          <View style={styles.attendanceContainer}>
            {groupedCheckIns.map((group, groupIndex) => (
              <View key={group.period} style={styles.periodGroup}>
                {/* Period Header */}
                <View style={styles.periodHeader}>
                  <Text style={styles.periodTitle}>
                    {group.period.charAt(0).toUpperCase() +
                      group.period.slice(1)}
                  </Text>
                  <Text style={styles.periodCount}>
                    {group.checkIns.length}{' '}
                    {group.checkIns.length === 1 ? 'presença' : 'presenças'}
                  </Text>
                </View>

                {/* Check-ins List */}
                <View style={styles.checkInsList}>
                  {group.checkIns.map((checkIn, index) => {
                    const classOcc = checkIn.class_occurrences;
                    const className = classOcc?.classes?.name || 'Aula';
                    const occurrenceDate = classOcc?.occurrence_date || '';
                    const startTime = classOcc?.start_time || '';
                    const endTime = classOcc?.end_time || '';

                    const isLastInGroup = index === group.checkIns.length - 1;
                    const isLastGroup =
                      groupIndex === groupedCheckIns.length - 1;

                    return (
                      <View key={checkIn.id} style={styles.checkInItem}>
                        {/* Timeline indicator */}
                        <View style={styles.timelineContainer}>
                          <View style={styles.timelineDot} />
                          {!(isLastInGroup && isLastGroup) && (
                            <View style={styles.timelineLine} />
                          )}
                        </View>

                        {/* Check-in content */}
                        <View style={styles.checkInContent}>
                          <Card padding="medium" style={styles.checkInCard}>
                            <View style={styles.checkInHeader}>
                              <View style={styles.checkInInfo}>
                                <Text style={styles.checkInClassName}>
                                  {className}
                                </Text>
                                {occurrenceDate && (
                                  <Text style={styles.checkInDate}>
                                    {formatDate(occurrenceDate)}
                                  </Text>
                                )}
                              </View>
                              <View style={styles.presenceIndicator}>
                                <Ionicons
                                  name="checkmark-circle"
                                  size={24}
                                  color="#10B981"
                                />
                              </View>
                            </View>

                            <View style={styles.checkInDetails}>
                              {startTime && endTime && (
                                <View style={styles.checkInDetailRow}>
                                  <Ionicons
                                    name="time-outline"
                                    size={16}
                                    color="#6B7280"
                                  />
                                  <Text style={styles.checkInDetailText}>
                                    {startTime.split(':').slice(0, 2).join(':')}{' '}
                                    - {endTime.split(':').slice(0, 2).join(':')}
                                  </Text>
                                </View>
                              )}
                              <View style={styles.checkInDetailRow}>
                                <Ionicons
                                  name="checkmark-outline"
                                  size={16}
                                  color="#6B7280"
                                />
                                <Text style={styles.checkInDetailText}>
                                  Confirmado às{' '}
                                  {formatTime(checkIn.checked_in_at)}
                                </Text>
                              </View>
                            </View>
                          </Card>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
  filterContainer: {
    marginBottom: 24,
  },
  filterScroll: {
    paddingRight: 24,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  attendanceContainer: {
    gap: 32,
  },
  periodGroup: {
    marginBottom: 8,
  },
  periodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  periodTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  periodCount: {
    fontSize: 14,
    color: '#6B7280',
  },
  checkInsList: {
    paddingLeft: 12,
  },
  checkInItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineContainer: {
    width: 24,
    alignItems: 'center',
    marginRight: 16,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginTop: 4,
    minHeight: 40,
  },
  checkInContent: {
    flex: 1,
    paddingBottom: 4,
  },
  checkInCard: {
    backgroundColor: '#FFFFFF',
  },
  checkInHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  checkInInfo: {
    flex: 1,
  },
  checkInClassName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  checkInDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  presenceIndicator: {
    marginLeft: 12,
  },
  checkInDetails: {
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  checkInDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkInDetailText: {
    fontSize: 14,
    color: '#6B7280',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
  },
});
