import React, { useState, useEffect, useMemo } from 'react';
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
  LoadingBar,
  EmptyState,
  Avatar,
} from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { apiRequest } from '../../src/utils/apiClient';
import { Ionicons } from '@expo/vector-icons';

interface ClassOccurrence {
  id: string;
  class_id: string;
  occurrence_date: string;
  start_time: string;
  end_time: string;
  classes?: {
    id: string;
    name: string;
  };
}

interface CheckIn {
  id: string;
  class_occurrence_id: string;
  checked_in_at: string;
}

export default function ProfessorDashboardScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const [todayClasses, setTodayClasses] = useState<ClassOccurrence[]>([]);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get today's date range
  const todayRange = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(today);
    const endDate = new Date(today);
    endDate.setHours(23, 59, 59, 999);
    return {
      start: startDate.toISOString(),
      end: endDate.toISOString(),
    };
  }, []);

  // Fetch today's classes and check-ins
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch today's class occurrences
        const classesResponse = await apiRequest<ClassOccurrence[]>(
          `/class-occurrences?startDate=${todayRange.start}&endDate=${todayRange.end}`,
          { method: 'GET' }
        );

        if (!classesResponse.ok) {
          throw new Error('Erro ao buscar aulas de hoje');
        }

        const classes = classesResponse.data || [];
        setTodayClasses(classes);

        // Fetch today's check-ins
        const checkInsResponse = await apiRequest<CheckIn[]>(
          `/check-ins?startDate=${todayRange.start}&endDate=${todayRange.end}`,
          { method: 'GET' }
        );

        if (checkInsResponse.ok) {
          setCheckIns(checkInsResponse.data || []);
        }
      } catch (err: any) {
        console.error('Error fetching dashboard data:', err);
        setError(err.message || 'Erro ao carregar dados');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [todayRange]);

  // Count expected students per class
  const getExpectedStudents = (classOccurrenceId: string): number => {
    return checkIns.filter((ci) => ci.class_occurrence_id === classOccurrenceId)
      .length;
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  // Sort classes by start time
  const sortedClasses = useMemo(() => {
    return [...todayClasses].sort((a, b) => {
      const timeA = a.start_time;
      const timeB = b.start_time;
      return timeA.localeCompare(timeB);
    });
  }, [todayClasses]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Hoje"
          right={
            <TouchableOpacity
              onPress={() => router.push('/(professor)/profile/edit' as any)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Avatar
                src={avatarUrl || undefined}
                name={user?.full_name || user?.email || ''}
              />
            </TouchableOpacity>
          }
        />
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#111827" />
        </View>
      </Screen>
    );
  }

  if (error && todayClasses.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Hoje"
          right={
            <TouchableOpacity
              onPress={() => router.push('/(professor)/profile/edit' as any)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Avatar
                src={avatarUrl || undefined}
                name={user?.full_name || user?.email || ''}
              />
            </TouchableOpacity>
          }
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar aulas"
            description={error}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title="Hoje"
        right={
          <TouchableOpacity
            onPress={() => router.push('/(professor)/profile/edit' as any)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Avatar
              src={avatarUrl || undefined}
              name={user?.full_name || user?.email || ''}
            />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Today's Date */}
        <View style={styles.dateSection}>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('pt-BR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Text>
        </View>

        {/* Today's Classes */}
        {sortedClasses.length === 0 ? (
          <Card padding="large" style={styles.emptyCard}>
            <EmptyState
              icon={
                <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
              }
              title="Nenhuma aula hoje"
              description="Não há aulas agendadas para hoje."
            />
            <View style={styles.emptyActions}>
              <TouchableOpacity
                style={styles.emptyActionButton}
                onPress={() => router.push('/(professor)/classes/today' as any)}
              >
                <Text style={styles.emptyActionText}>Ver todas as aulas</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ) : (
          <View style={styles.classesContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Aulas de hoje</Text>
              <TouchableOpacity
                onPress={() => router.push('/(professor)/classes/today' as any)}
              >
                <Text style={styles.seeAllText}>Ver todas</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.classesList}>
              {sortedClasses.map((classOccurrence) => {
                const expectedStudents = getExpectedStudents(
                  classOccurrence.id
                );
                const className = classOccurrence.classes?.name || 'Aula';

                return (
                  <TouchableOpacity
                    key={classOccurrence.id}
                    style={styles.classCard}
                    onPress={() =>
                      router.push(
                        `/(professor)/classes/${classOccurrence.id}` as any
                      )
                    }
                    activeOpacity={0.7}
                  >
                    <Card padding="medium" style={styles.classCardContent}>
                      <View style={styles.classHeader}>
                        <View style={styles.classInfo}>
                          <Text style={styles.className}>{className}</Text>
                          <View style={styles.classTime}>
                            <Ionicons
                              name="time-outline"
                              size={16}
                              color="#6B7280"
                            />
                            <Text style={styles.classTimeText}>
                              {formatTime(classOccurrence.start_time)} -{' '}
                              {formatTime(classOccurrence.end_time)}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.studentsBadge}>
                          <Ionicons
                            name="people-outline"
                            size={20}
                            color="#6366F1"
                          />
                          <Text style={styles.studentsCount}>
                            {expectedStudents}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.classFooter}>
                        <Text style={styles.expectedText}>
                          {expectedStudents === 0
                            ? 'Nenhum aluno confirmado'
                            : expectedStudents === 1
                              ? '1 aluno confirmado'
                              : `${expectedStudents} alunos confirmados`}
                        </Text>
                        <Ionicons
                          name="chevron-forward"
                          size={20}
                          color="#9CA3AF"
                        />
                      </View>
                    </Card>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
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
  dateSection: {
    marginBottom: 24,
  },
  dateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textTransform: 'capitalize',
  },
  classesContainer: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  classesList: {
    gap: 12,
  },
  classCard: {
    marginBottom: 4,
  },
  classCardContent: {
    backgroundColor: '#FFFFFF',
  },
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  classTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  classTimeText: {
    fontSize: 14,
    color: '#6B7280',
  },
  studentsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  studentsCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
  },
  classFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  expectedText: {
    fontSize: 14,
    color: '#6B7280',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
  },
  emptyActions: {
    marginTop: 24,
    gap: 12,
  },
  emptyActionButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#6366F1',
    borderRadius: 8,
    alignItems: 'center',
  },
  emptyActionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  quickActions: {
    marginTop: 24,
    gap: 12,
  },
  quickActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    gap: 12,
  },
  quickActionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
});
