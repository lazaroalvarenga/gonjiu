import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Card, LoadingBar, EmptyState } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useGuardianProgress } from '../../hooks/useGuardianProgress';
import { useStudentContext } from '../../contexts/StudentContext';
import { useGuardianCheckIns } from '../../hooks/useGuardianCheckIns';
import { Ionicons } from '@expo/vector-icons';

type TimelineItem =
  | { type: 'graduation'; id: string; date: Date; graduation: any }
  | { type: 'checkin'; id: string; date: Date; checkIn: any };

type PeriodFilter = 'all' | 'month' | '3months' | '6months' | 'year';

export default function GuardianProgressScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();
  const {
    currentGraduation,
    graduationHistory,
    loading: progressLoading,
    error: progressError,
  } = useGuardianProgress();
  const { checkIns, loading: checkInsLoading } = useGuardianCheckIns();
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');

  const loading = progressLoading || checkInsLoading;

  // Redirect if no student selected
  useEffect(() => {
    if (!selectedStudent) {
      router.replace('/(guardian)/select-student');
    }
  }, [selectedStudent, router]);

  if (!selectedStudent) {
    return null;
  }

  // Calculate progress summary
  const progressSummary = useMemo(() => {
    const totalSessions = checkIns.length;

    // Get start date (first graduation or first check-in)
    let startDate: Date | null = null;
    if (graduationHistory.length > 0) {
      // Get the oldest graduation (last in array since it's sorted DESC)
      const oldestGraduation = graduationHistory[graduationHistory.length - 1];
      startDate = new Date(oldestGraduation.awarded_at);
    } else if (checkIns.length > 0) {
      // Fallback to first check-in
      const sortedCheckIns = [...checkIns].sort(
        (a, b) =>
          new Date(a.checked_in_at).getTime() -
          new Date(b.checked_in_at).getTime()
      );
      startDate = new Date(sortedCheckIns[0].checked_in_at);
    }

    // Format start date (month year) - capitalize first letter
    const startDateFormatted = startDate
      ? (() => {
          const formatted = startDate.toLocaleDateString('pt-BR', {
            month: 'short',
            year: 'numeric',
          });
          // Capitalize first letter
          return formatted.charAt(0).toUpperCase() + formatted.slice(1);
        })()
      : null;

    return {
      totalSessions,
      startDate,
      startDateFormatted,
    };
  }, [checkIns, graduationHistory]);

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatMonthYear = (date: Date): string => {
    return date.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric',
    });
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

  // Filter data by period
  const filteredData = useMemo(() => {
    const now = new Date();
    let cutoffDate = new Date(0); // All time

    switch (periodFilter) {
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

    const filteredGraduations = graduationHistory.filter((g) => {
      const date = new Date(g.awarded_at);
      return date >= cutoffDate;
    });

    const filteredCheckIns = checkIns.filter((ci) => {
      const date = new Date(ci.checked_in_at);
      return date >= cutoffDate;
    });

    return { filteredGraduations, filteredCheckIns };
  }, [graduationHistory, checkIns, periodFilter]);

  // Create timeline combining graduations and check-ins
  const timeline = useMemo(() => {
    const items: TimelineItem[] = [];

    // Add graduations
    filteredData.filteredGraduations.forEach((graduation) => {
      items.push({
        type: 'graduation',
        id: graduation.id,
        date: new Date(graduation.awarded_at),
        graduation,
      });
    });

    // Add check-ins
    filteredData.filteredCheckIns.forEach((checkIn) => {
      items.push({
        type: 'checkin',
        id: checkIn.id,
        date: new Date(checkIn.checked_in_at),
        checkIn,
      });
    });

    // Sort by date (most recent first)
    return items.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [filteredData]);

  // Group timeline by month for visual continuity
  const timelineByMonth = useMemo(() => {
    const grouped: Record<string, TimelineItem[]> = {};

    timeline.forEach((item) => {
      const monthKey = formatMonthYear(item.date);
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(item);
    });

    // Sort months (most recent first)
    const sortedMonths = Object.keys(grouped).sort((a, b) => {
      const dateA = new Date(a);
      const dateB = new Date(b);
      return dateB.getTime() - dateA.getTime();
    });

    return sortedMonths.map((month) => ({
      month,
      items: grouped[month].sort((a, b) => b.date.getTime() - a.date.getTime()),
    }));
  }, [timeline]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Progresso - ${selectedStudent.full_name}`}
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

  if (progressError && !currentGraduation && graduationHistory.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Progresso - ${selectedStudent.full_name}`}
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar progresso"
            description={progressError}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title={`Progresso - ${selectedStudent.full_name}`}
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Progress Header */}
        <Card padding="large" style={styles.progressHeaderCard}>
          <Text style={styles.progressHeaderTitle}>Progresso</Text>

          <View style={styles.progressHeaderGrid}>
            {/* Current Level */}
            <View style={styles.progressHeaderItem}>
              <Text style={styles.progressHeaderLabel}>Nível atual</Text>
              <Text style={styles.progressHeaderValue}>
                {currentGraduation ? currentGraduation.name : 'Sem graduação'}
              </Text>
            </View>

            {/* Started */}
            {progressSummary.startDateFormatted && (
              <View style={styles.progressHeaderItem}>
                <Text style={styles.progressHeaderLabel}>Início</Text>
                <Text style={styles.progressHeaderValue}>
                  {progressSummary.startDateFormatted}
                </Text>
              </View>
            )}

            {/* Sessions */}
            <View style={styles.progressHeaderItem}>
              <Text style={styles.progressHeaderLabel}>Sessões</Text>
              <Text style={styles.progressHeaderValue}>
                {progressSummary.totalSessions}
              </Text>
            </View>
          </View>
        </Card>

        {/* Period Filter */}
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {(
              ['all', 'month', '3months', '6months', 'year'] as PeriodFilter[]
            ).map((period) => {
              const labels: Record<PeriodFilter, string> = {
                all: 'Todo período',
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

        {/* Timeline */}
        {timelineByMonth.length > 0 ? (
          <View style={styles.timelineContainer}>
            {timelineByMonth.map((monthGroup, monthIndex) => (
              <View key={monthGroup.month} style={styles.monthGroup}>
                {/* Month Header */}
                <View style={styles.monthHeader}>
                  <Text style={styles.monthTitle}>
                    {monthGroup.month.charAt(0).toUpperCase() +
                      monthGroup.month.slice(1)}
                  </Text>
                </View>

                {/* Timeline Items */}
                <View style={styles.timeline}>
                  {monthGroup.items.map((item, itemIndex) => {
                    const isLastInMonth =
                      itemIndex === monthGroup.items.length - 1;
                    const isLastMonth =
                      monthIndex === timelineByMonth.length - 1;

                    if (item.type === 'graduation') {
                      const beltColor = getBeltColor(
                        item.graduation.graduation_levels.belt_color
                      );
                      return (
                        <View key={item.id} style={styles.timelineItem}>
                          <View style={styles.timelineLineContainer}>
                            <View
                              style={[
                                styles.timelineDot,
                                { backgroundColor: beltColor },
                                beltColor === '#FFFFFF' &&
                                  styles.timelineDotBorder,
                              ]}
                            />
                            {!(isLastInMonth && isLastMonth) && (
                              <View style={styles.timelineLine} />
                            )}
                          </View>
                          <View style={styles.timelineContent}>
                            <View style={styles.graduationItem}>
                              <View style={styles.graduationHeader}>
                                <View
                                  style={[
                                    styles.graduationBeltCircle,
                                    { backgroundColor: beltColor },
                                    beltColor === '#FFFFFF' &&
                                      styles.graduationBeltCircleBorder,
                                  ]}
                                />
                                <Text style={styles.graduationBeltName}>
                                  {item.graduation.graduation_levels.name}
                                </Text>
                              </View>
                              <Text style={styles.graduationDate}>
                                {formatDate(item.date)}
                              </Text>
                              {item.graduation.notes && (
                                <Text style={styles.graduationNotes}>
                                  {item.graduation.notes}
                                </Text>
                              )}
                            </View>
                          </View>
                        </View>
                      );
                    } else {
                      return (
                        <View key={item.id} style={styles.timelineItem}>
                          <View style={styles.timelineLineContainer}>
                            <View style={styles.timelineDotSmall} />
                            {!(isLastInMonth && isLastMonth) && (
                              <View style={styles.timelineLine} />
                            )}
                          </View>
                          <View style={styles.timelineContent}>
                            <View style={styles.checkInItem}>
                              <Text style={styles.checkInDate}>
                                {formatDate(item.date)}
                              </Text>
                              <Text style={styles.checkInTime}>
                                {item.checkIn.checked_in_at
                                  ? new Date(
                                      item.checkIn.checked_in_at
                                    ).toLocaleTimeString('pt-BR', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })
                                  : ''}
                              </Text>
                            </View>
                          </View>
                        </View>
                      );
                    }
                  })}
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Card padding="large" style={styles.emptyCard}>
            <EmptyState
              icon={<Ionicons name="time-outline" size={48} color="#9CA3AF" />}
              title="Nenhum progresso registrado ainda"
              description="O histórico de graduações e presenças aparecerá aqui quando houver dados."
            />
          </Card>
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
  progressHeaderCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 24,
  },
  progressHeaderTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 20,
  },
  progressHeaderGrid: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  progressHeaderItem: {
    flex: 1,
    minWidth: 100,
  },
  progressHeaderLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  progressHeaderValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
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
  timelineContainer: {
    gap: 32,
  },
  monthGroup: {
    marginBottom: 8,
  },
  monthHeader: {
    marginBottom: 16,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  timeline: {
    paddingLeft: 12,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineLineContainer: {
    width: 24,
    alignItems: 'center',
    marginRight: 16,
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  timelineDotBorder: {
    borderColor: '#9CA3AF',
  },
  timelineDotSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9CA3AF',
    marginTop: 4,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginTop: 4,
    minHeight: 40,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 4,
  },
  graduationItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  graduationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  graduationBeltCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  graduationBeltCircleBorder: {
    borderColor: '#9CA3AF',
  },
  graduationBeltName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  graduationDate: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  graduationNotes: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    marginTop: 4,
  },
  checkInItem: {
    paddingLeft: 8,
    paddingVertical: 4,
  },
  checkInDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  checkInTime: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
  },
});
