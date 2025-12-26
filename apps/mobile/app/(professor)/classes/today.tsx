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
import { Screen, Header, Card, LoadingBar, EmptyState } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { apiRequest } from '../../../src/utils/apiClient';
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

export default function InstructorTodayClassesScreen() {
  const { user } = useAuth();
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
        console.error('Error fetching today classes:', err);
        setError(err.message || 'Erro ao carregar aulas');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [todayRange]);

  // Get attendance status for a class
  const getAttendanceStatus = (classOccurrenceId: string) => {
    const classCheckIns = checkIns.filter(
      (ci) => ci.class_occurrence_id === classOccurrenceId
    );
    return {
      count: classCheckIns.length,
      hasAttendance: classCheckIns.length > 0,
    };
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  // Sort classes chronologically by start time
  const sortedClasses = useMemo(() => {
    return [...todayClasses].sort((a, b) => {
      return a.start_time.localeCompare(b.start_time);
    });
  }, [todayClasses]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Aulas de hoje"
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

  if (error && todayClasses.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Aulas de hoje"
          showBackButton
          onBackPress={() => router.back()}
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
        title="Aulas de hoje"
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {sortedClasses.length === 0 ? (
          <Card padding="large" style={styles.emptyCard}>
            <EmptyState
              icon={
                <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
              }
              title="Nenhuma aula hoje"
              description="Não há aulas agendadas para hoje."
            />
          </Card>
        ) : (
          <View style={styles.classesList}>
            {sortedClasses.map((classOccurrence, index) => {
              const attendance = getAttendanceStatus(classOccurrence.id);
              const className = classOccurrence.classes?.name || 'Aula';
              const isLast = index === sortedClasses.length - 1;

              return (
                <View key={classOccurrence.id}>
                  <TouchableOpacity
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
                          <View style={styles.classTimeRow}>
                            <Ionicons
                              name="time-outline"
                              size={16}
                              color="#6B7280"
                            />
                            <Text style={styles.classTime}>
                              {formatTime(classOccurrence.start_time)} -{' '}
                              {formatTime(classOccurrence.end_time)}
                            </Text>
                          </View>
                          <View style={styles.instructorRow}>
                            <Ionicons
                              name="person-outline"
                              size={16}
                              color="#6B7280"
                            />
                            <Text style={styles.instructorText}>
                              {user?.full_name || 'Instrutor'}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.attendanceIndicator}>
                          {attendance.hasAttendance ? (
                            <View style={styles.attendanceBadge}>
                              <Ionicons
                                name="checkmark-circle"
                                size={20}
                                color="#10B981"
                              />
                              <Text style={styles.attendanceText}>
                                {attendance.count}
                              </Text>
                            </View>
                          ) : (
                            <View style={styles.noAttendanceBadge}>
                              <Ionicons
                                name="ellipse-outline"
                                size={20}
                                color="#9CA3AF"
                              />
                            </View>
                          )}
                        </View>
                      </View>
                    </Card>
                  </TouchableOpacity>
                  {!isLast && <View style={styles.classSeparator} />}
                </View>
              );
            })}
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
  classesList: {
    gap: 0,
  },
  classCard: {
    marginBottom: 0,
  },
  classCardContent: {
    backgroundColor: '#FFFFFF',
  },
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  classInfo: {
    flex: 1,
    gap: 8,
  },
  className: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  classTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  classTime: {
    fontSize: 14,
    color: '#6B7280',
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  instructorText: {
    fontSize: 14,
    color: '#6B7280',
  },
  attendanceIndicator: {
    marginLeft: 16,
  },
  attendanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  attendanceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  noAttendanceBadge: {
    padding: 4,
  },
  classSeparator: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
    marginLeft: 0,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
  },
});
