import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Card, LoadingBar } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useProgress } from '../../hooks/useProgress';
import { useCheckIns } from '../../hooks/useCheckIns';
import { useStudentHome } from '../../hooks/useStudentHome';
// TODO: Re-enable when types are available
// import { useTimeline } from '../../hooks/useTimeline';
// import { TimelineList } from '../../components/TimelineList';
import { Ionicons } from '@expo/vector-icons';

type TimelineItem =
  | { type: 'graduation'; id: string; date: Date; graduation: any }
  | { type: 'checkin'; id: string; date: Date; checkIn: any };

type PeriodFilter = 'all' | 'month' | '3months' | '6months' | 'year';

export default function ProgressScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const {
    currentGraduation,
    graduationHistory,
    loading: progressLoading,
    error: progressError,
  } = useProgress();
  const { checkIns, loading: checkInsLoading } = useCheckIns();
  const { subscription } = useStudentHome();
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  // TODO: Enable unified timeline when types are available
  // const [showUnifiedTimeline, setShowUnifiedTimeline] = useState(false);
  // const { events: timelineEvents, loading: timelineLoading, hasMore, loadMore } = useTimeline(
  //   user?.id || null,
  //   periodFilter
  // );

  const loading = progressLoading || checkInsLoading;

  // Calculate progress summary
  const progressSummary = useMemo(() => {
    const totalSessions = checkIns.length;

    // Get start date (first graduation or subscription created_at)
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

    // Calculate duration
    let durationText = '';
    if (startDate) {
      const now = new Date();
      const diffTime = now.getTime() - startDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const years = Math.floor(diffDays / 365);
      const months = Math.floor((diffDays % 365) / 30);

      if (years > 0 && months > 0) {
        durationText = `${years} ${years === 1 ? 'ano' : 'anos'} ${months} ${months === 1 ? 'mês' : 'meses'} no programa`;
      } else if (years > 0) {
        durationText = `${years} ${years === 1 ? 'ano' : 'anos'} no programa`;
      } else if (months > 0) {
        durationText = `${months} ${months === 1 ? 'mês' : 'meses'} no programa`;
      } else {
        durationText = `${diffDays} ${diffDays === 1 ? 'dia' : 'dias'} no programa`;
      }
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
      durationText,
    };
  }, [checkIns, graduationHistory, subscription]);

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
          title="Progresso"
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
          <ActivityIndicator size="large" color="#111827" />
        </View>
      </Screen>
    );
  }

  if (progressError && !currentGraduation && graduationHistory.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Progresso"
          showBackButton
          onBackPress={() => router.back()}
          showAvatar
          avatarProps={{
            src: avatarUrl || undefined,
            name: user?.full_name || user?.email || '',
          }}
        />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{progressError}</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title="Progresso"
        showBackButton
        onBackPress={() => router.back()}
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Progress Header */}
        <Card padding="large" style={styles.progressHeaderCard}>
          <Text style={styles.progressHeaderTitle}>Seu Progresso</Text>

          <View style={styles.progressHeaderGrid}>
            {/* Current Level */}
            <View style={styles.progressHeaderItem}>
              <Text style={styles.progressHeaderLabel}>Nível atual</Text>
              <Text style={styles.progressHeaderValue}>
                {currentGraduation
                  ? currentGraduation.graduation_levels.name
                  : 'Sem graduação'}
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

          {/* Duration */}
          {progressSummary.durationText && (
            <Text style={styles.progressHeaderDuration}>
              {progressSummary.durationText}
            </Text>
          )}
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
        {timeline.length === 0 ? (
          <Card padding="large" style={styles.emptyCard}>
            <View style={styles.emptyContent}>
              <Ionicons name="trending-up-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyTitle}>
                {periodFilter === 'all'
                  ? 'Nenhum registro de progresso'
                  : 'Nenhum registro no período'}
              </Text>
              <Text style={styles.emptyText}>
                {periodFilter === 'all'
                  ? 'Seu progresso aparecerá aqui após graduações e confirmações de presença nas aulas.'
                  : 'Não há registros de progresso no período selecionado. Selecione outro período ou visualize todo o histórico.'}
              </Text>
            </View>
          </Card>
        ) : (
          <View style={styles.timelineContainer}>
            {timelineByMonth.map(({ month, items }, monthIndex) => (
              <View key={month} style={styles.monthSection}>
                <View style={styles.monthHeader}>
                  <View style={styles.monthLine} />
                  <Text style={styles.monthLabel}>{month}</Text>
                  <View style={styles.monthLine} />
                </View>

                <View style={styles.timeline}>
                  {items.map((item, itemIndex) => {
                    const isLastInMonth =
                      itemIndex === items.length - 1 &&
                      monthIndex === timelineByMonth.length - 1;

                    if (item.type === 'graduation') {
                      return (
                        <View key={item.id} style={styles.timelineItem}>
                          <View style={styles.timelineLineContainer}>
                            <View style={styles.timelineDot}>
                              <View
                                style={[
                                  styles.graduationDot,
                                  {
                                    backgroundColor: getBeltColor(
                                      item.graduation.graduation_levels
                                        .belt_color
                                    ),
                                    borderWidth:
                                      item.graduation.graduation_levels
                                        .belt_color === 'white'
                                        ? 1
                                        : 0,
                                    borderColor: '#E5E7EB',
                                  },
                                ]}
                              />
                            </View>
                            {!isLastInMonth && (
                              <View style={styles.timelineLine} />
                            )}
                          </View>
                          <View style={styles.timelineContent}>
                            <Card
                              padding="medium"
                              style={styles.graduationCard}
                            >
                              <View style={styles.graduationCardHeader}>
                                <Text style={styles.graduationCardTitle}>
                                  {item.graduation.graduation_levels.name}
                                </Text>
                                <Text style={styles.graduationCardDate}>
                                  {formatDate(item.date)}
                                </Text>
                              </View>
                              {item.graduation.notes && (
                                <Text style={styles.graduationCardNotes}>
                                  {item.graduation.notes}
                                </Text>
                              )}
                            </Card>
                          </View>
                        </View>
                      );
                    }

                    // Check-in item
                    const classOcc = item.checkIn.class_occurrences;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.timelineItem}
                        onPress={() => {
                          if (classOcc?.id) {
                            router.push(
                              `/(student)/classes/${classOcc.id}` as any
                            );
                          }
                        }}
                        activeOpacity={0.7}
                      >
                        <View style={styles.timelineLineContainer}>
                          <View style={styles.timelineDot}>
                            <View style={styles.checkInDot} />
                          </View>
                          {!isLastInMonth && (
                            <View style={styles.timelineLine} />
                          )}
                        </View>
                        <View style={styles.timelineContent}>
                          <View style={styles.checkInItem}>
                            <Text style={styles.checkInClassName}>
                              {classOcc?.classes?.name || 'Aula'}
                            </Text>
                            <Text style={styles.checkInDate}>
                              {formatDate(item.date)}
                            </Text>
                          </View>
                        </View>
                      </TouchableOpacity>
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
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
  },
  // Progress Header
  progressHeaderCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 24,
  },
  progressHeaderTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 24,
  },
  progressHeaderGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  progressHeaderItem: {
    flex: 1,
    alignItems: 'flex-start',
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
    fontWeight: '700',
    color: '#111827',
  },
  progressHeaderDuration: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
  },
  // Filter
  filterContainer: {
    marginBottom: 24,
  },
  filterScroll: {
    gap: 8,
    paddingRight: 24,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterButtonActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  // Timeline
  timelineContainer: {
    gap: 32,
  },
  monthSection: {
    gap: 16,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  monthLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  monthLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    textTransform: 'capitalize',
  },
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 16,
  },
  timelineLineContainer: {
    alignItems: 'center',
    width: 24,
  },
  timelineDot: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  graduationDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  checkInDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6366F1',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E7EB',
    minHeight: 40,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 24,
  },
  // Graduation Card
  graduationCard: {
    backgroundColor: '#FFFFFF',
  },
  graduationCardHeader: {
    marginBottom: 8,
  },
  graduationCardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  graduationCardDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  graduationCardNotes: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  // Check-in Item
  checkInItem: {
    paddingVertical: 8,
  },
  checkInClassName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  checkInDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  // Empty State
  emptyCard: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyContent: {
    alignItems: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  timelineToggleCard: {
    marginBottom: 16,
  },
  timelineToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  timelineToggleText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  unifiedTimelineCard: {
    marginBottom: 16,
  },
  unifiedTimelineContainer: {
    maxHeight: 400,
    marginTop: 16,
  },
});
