import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen, Header, Card, LoadingBar, Avatar } from '@gonjiu/ui';
import { useStudents } from '../../../../hooks/useStudents';
import { useAllCheckIns } from '../../../../hooks/useAllCheckIns';
import { Ionicons } from '@expo/vector-icons';

interface GraduationHistoryItem {
  id: string;
  profile_id: string;
  graduation_level_id: string;
  awarded_at: string;
  notes?: string | null;
  graduation_levels: {
    id: string;
    name: string;
    belt_color: string;
    order_index: number;
  };
}

type PeriodFilter = 'all' | 'month' | '3months' | '6months' | 'year';

export default function InstructorStudentHistoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { students, loading: studentsLoading } = useStudents('student');
  const { checkIns, loading: checkInsLoading } = useAllCheckIns();
  const [graduationHistory, setGraduationHistory] = useState<
    GraduationHistoryItem[]
  >([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');

  const student = students.find((s) => s.id === id);

  // Fetch graduation history
  React.useEffect(() => {
    const fetchHistory = async () => {
      if (!id) return;

      setLoadingHistory(true);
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

        const historyResponse = await fetch(
          `${API_URL}/graduations/history/${id}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (historyResponse.ok) {
          const history: GraduationHistoryItem[] = await historyResponse.json();
          setGraduationHistory(history);
        }
      } catch (err: any) {
        console.error('Error fetching history:', err);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchHistory();
  }, [id]);

  const loading = studentsLoading || checkInsLoading || loadingHistory;

  // Get student check-ins
  const studentCheckIns = useMemo(() => {
    if (!id) return [];
    return checkIns.filter((ci) => ci.profile_id === id);
  }, [checkIns, id]);

  // Filter by period
  const filteredData = useMemo(() => {
    const now = new Date();
    let cutoffDate: Date | null = null;

    switch (periodFilter) {
      case 'month':
        cutoffDate = new Date(now);
        cutoffDate.setMonth(now.getMonth() - 1);
        break;
      case '3months':
        cutoffDate = new Date(now);
        cutoffDate.setMonth(now.getMonth() - 3);
        break;
      case '6months':
        cutoffDate = new Date(now);
        cutoffDate.setMonth(now.getMonth() - 6);
        break;
      case 'year':
        cutoffDate = new Date(now);
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        cutoffDate = null;
    }

    const filteredGraduations = cutoffDate
      ? graduationHistory.filter(
          (grad) => new Date(grad.awarded_at) >= cutoffDate!
        )
      : graduationHistory;

    const filteredCheckIns = cutoffDate
      ? studentCheckIns.filter(
          (ci) => new Date(ci.checked_in_at) >= cutoffDate!
        )
      : studentCheckIns;

    return { filteredGraduations, filteredCheckIns };
  }, [graduationHistory, studentCheckIns, periodFilter]);

  // Build timeline
  const timeline = useMemo(() => {
    const items: Array<
      | { type: 'graduation'; id: string; date: Date; graduation: any }
      | { type: 'checkin'; id: string; date: Date; checkIn: any }
    > = [];

    // Add graduations
    filteredData.filteredGraduations.forEach((grad) => {
      items.push({
        type: 'graduation',
        id: grad.id,
        date: new Date(grad.awarded_at),
        graduation: grad,
      });
    });

    // Add check-ins
    filteredData.filteredCheckIns
      .sort(
        (a, b) =>
          new Date(a.checked_in_at).getTime() -
          new Date(b.checked_in_at).getTime()
      )
      .forEach((checkIn) => {
        items.push({
          type: 'checkin',
          id: checkIn.id,
          date: new Date(checkIn.checked_in_at),
          checkIn,
        });
      });

    // Sort by date (newest first)
    return items.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [filteredData]);

  // Group timeline by month
  const timelineByMonth = useMemo(() => {
    const groups: Record<string, typeof timeline> = {};
    timeline.forEach((item) => {
      const monthKey = item.date.toLocaleDateString('pt-BR', {
        year: 'numeric',
        month: 'long',
      });
      if (!groups[monthKey]) {
        groups[monthKey] = [];
      }
      groups[monthKey].push(item);
    });
    return groups;
  }, [timeline]);

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getBeltColor = (color: string): string => {
    const colors: Record<string, string> = {
      white: '#FFFFFF',
      blue: '#3B82F6',
      purple: '#A855F7',
      brown: '#92400E',
      black: '#000000',
      yellow: '#FBBF24',
      orange: '#F97316',
      green: '#10B981',
      gray: '#6B7280',
    };
    return colors[color.toLowerCase()] || '#6B7280';
  };

  const getPeriodLabel = (filter: PeriodFilter): string => {
    const labels: Record<PeriodFilter, string> = {
      all: 'Todo período',
      month: 'Este mês',
      '3months': '3 meses',
      '6months': '6 meses',
      year: 'Este ano',
    };
    return labels[filter];
  };

  if (loading || !student) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Histórico do Aluno"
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

  return (
    <Screen style={styles.container}>
      <Header
        title="Histórico do Aluno"
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Student Info */}
        <Card padding="medium" style={styles.studentCard}>
          <View style={styles.studentInfo}>
            <Avatar
              src={student.avatar_url || undefined}
              name={student.full_name}
              size="large"
            />
            <View style={styles.studentDetails}>
              <Text style={styles.studentName}>{student.full_name}</Text>
              <Text style={styles.studentEmail}>{student.email}</Text>
            </View>
          </View>
        </Card>

        {/* Period Filter */}
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScrollContent}
          >
            {(
              ['all', 'month', '3months', '6months', 'year'] as PeriodFilter[]
            ).map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterButton,
                  periodFilter === filter && styles.filterButtonActive,
                ]}
                onPress={() => setPeriodFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    periodFilter === filter && styles.filterButtonTextActive,
                  ]}
                >
                  {getPeriodLabel(filter)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Timeline */}
        <Card padding="medium" style={styles.timelineCard}>
          {Object.keys(timelineByMonth).length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="time-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>
                Nenhum histórico disponível para o período selecionado
              </Text>
            </View>
          ) : (
            <View style={styles.timeline}>
              {Object.entries(timelineByMonth)
                .sort((a, b) => {
                  const dateA = new Date(a[1][0]?.date || new Date()).getTime();
                  const dateB = new Date(b[1][0]?.date || new Date()).getTime();
                  return dateB - dateA;
                })
                .map(([month, items]) => (
                  <View key={month} style={styles.monthGroup}>
                    <Text style={styles.monthLabel}>
                      {month.charAt(0).toUpperCase() + month.slice(1)}
                    </Text>
                    {items.map((item, index) => (
                      <View
                        key={item.id}
                        style={[
                          styles.timelineItem,
                          index === items.length - 1 && styles.timelineItemLast,
                        ]}
                      >
                        {item.type === 'graduation' ? (
                          <View style={styles.graduationItem}>
                            {index !== items.length - 1 && (
                              <View style={styles.timelineLine} />
                            )}
                            <View
                              style={[
                                styles.timelineDot,
                                {
                                  backgroundColor: getBeltColor(
                                    item.graduation.graduation_levels.belt_color
                                  ),
                                },
                              ]}
                            />
                            <View style={styles.timelineContent}>
                              <View style={styles.timelineHeader}>
                                <Text style={styles.timelineTitle}>
                                  {item.graduation.graduation_levels.name}
                                </Text>
                                <Text style={styles.timelineDate}>
                                  {formatDate(item.date)}
                                </Text>
                              </View>
                              {item.graduation.notes && (
                                <Text style={styles.timelineNotes}>
                                  {item.graduation.notes}
                                </Text>
                              )}
                            </View>
                          </View>
                        ) : (
                          <View style={styles.checkInItem}>
                            {index !== items.length - 1 && (
                              <View style={styles.timelineLine} />
                            )}
                            <View style={styles.timelineDotSmall} />
                            <View style={styles.timelineContent}>
                              <View style={styles.timelineHeader}>
                                <Text style={styles.checkInText}>
                                  Presença em aula
                                </Text>
                                <Text style={styles.timelineDate}>
                                  {formatDate(item.date)} às{' '}
                                  {formatTime(item.date)}
                                </Text>
                              </View>
                            </View>
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                ))}
            </View>
          )}
        </Card>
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
  studentCard: {
    marginBottom: 16,
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterScrollContent: {
    gap: 8,
    paddingRight: 24,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#6366F1',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  timelineCard: {
    marginBottom: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 48,
    gap: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  timeline: {
    gap: 32,
  },
  monthGroup: {
    gap: 16,
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  timelineItem: {
    position: 'relative',
    paddingLeft: 32,
    marginBottom: 16,
  },
  timelineItemLast: {
    marginBottom: 0,
  },
  timelineItemLastLine: {
    display: 'none',
  },
  graduationItem: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  checkInItem: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  timelineLine: {
    position: 'absolute',
    left: 7,
    top: 20,
    bottom: -16,
    width: 2,
    backgroundColor: '#E5E7EB',
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    marginTop: 4,
    zIndex: 1,
  },
  timelineDotSmall: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#9CA3AF',
    zIndex: 1,
  },
  timelineContent: {
    flex: 1,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 4,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  checkInText: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  timelineDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  timelineNotes: {
    fontSize: 14,
    color: '#111827',
    marginTop: 8,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
});
