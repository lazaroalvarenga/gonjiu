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
import { Screen, Header, Card, LoadingBar, Avatar } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import {
  useDashboardMetrics,
  useOverdueStudents,
  useAbsentStudents,
} from '../../hooks/useReports';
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

export default function AdminDashboardScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const { metrics, loading: metricsLoading } = useDashboardMetrics();
  const { students: overdueStudents } = useOverdueStudents();
  const { students: absentStudents } = useAbsentStudents();
  const [todayClasses, setTodayClasses] = useState<ClassOccurrence[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(true);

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

  // Fetch today's classes
  useEffect(() => {
    const fetchTodayClasses = async () => {
      setLoadingClasses(true);
      try {
        const response = await apiRequest<ClassOccurrence[]>(
          `/class-occurrences?startDate=${todayRange.start}&endDate=${todayRange.end}`,
          { method: 'GET' }
        );

        if (response.ok && response.data) {
          setTodayClasses(response.data);
        }
      } catch (err: any) {
        console.error('Error fetching today classes:', err);
      } finally {
        setLoadingClasses(false);
      }
    };

    fetchTodayClasses();
  }, [todayRange]);

  const loading = metricsLoading || loadingClasses;

  // Calculate financial summary
  const financialSummary = useMemo(() => {
    if (!metrics) {
      return { paid: 0, pending: 0, overdue: 0 };
    }
    return {
      paid: metrics.paidInvoices || 0,
      pending: metrics.openInvoices || 0,
      overdue: metrics.overdueInvoices || 0,
    };
  }, [metrics]);

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  return (
    <Screen style={styles.container}>
      <Header
        title="Dashboard"
        right={
          <TouchableOpacity
            onPress={() => router.push('/(admin)/profile/edit' as any)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Avatar
              src={avatarUrl || undefined}
              name={user?.full_name || user?.email || ''}
            />
          </TouchableOpacity>
        }
      />

      {loading ? (
        <>
          <LoadingBar visible={true} />
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#111827" />
          </View>
        </>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Key Numbers - Visible without scrolling */}
          <View style={styles.keyNumbers}>
            <Card padding="medium" style={styles.keyNumberCard}>
              <Text style={styles.keyNumberValue}>
                {metrics?.totalStudents || 0}
              </Text>
              <Text style={styles.keyNumberLabel}>Alunos Ativos</Text>
              <TouchableOpacity
                style={styles.keyNumberLink}
                onPress={() => router.push('/(admin)/students' as any)}
              >
                <Text style={styles.keyNumberLinkText}>Ver alunos</Text>
                <Ionicons name="arrow-forward" size={16} color="#6366F1" />
              </TouchableOpacity>
            </Card>

            <Card padding="medium" style={styles.keyNumberCard}>
              <Text style={styles.keyNumberValue}>{todayClasses.length}</Text>
              <Text style={styles.keyNumberLabel}>Aulas Hoje</Text>
              <TouchableOpacity
                style={styles.keyNumberLink}
                onPress={() => router.push('/(admin)/classes' as any)}
              >
                <Text style={styles.keyNumberLinkText}>Ver aulas</Text>
                <Ionicons name="arrow-forward" size={16} color="#6366F1" />
              </TouchableOpacity>
            </Card>
          </View>

          {/* Financial Status Summary */}
          <TouchableOpacity
            onPress={() => router.push('/(admin)/finance' as any)}
            activeOpacity={0.7}
            style={styles.financialCardTouchable}
          >
            <Card padding="medium" style={styles.financialCard}>
              <View style={styles.financialHeader}>
                <Text style={styles.sectionTitle}>Status Financeiro</Text>
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    router.push('/(admin)/invoices' as any);
                  }}
                >
                  <Text style={styles.seeAllText}>Ver faturas</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.financialSummary}>
                <View style={styles.financialItem}>
                  <View
                    style={[styles.financialBadge, styles.financialBadgePaid]}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#10B981"
                    />
                  </View>
                  <View style={styles.financialItemInfo}>
                    <Text style={styles.financialValue}>
                      {financialSummary.paid}
                    </Text>
                    <Text style={styles.financialLabel}>Pagas</Text>
                  </View>
                </View>
                <View style={styles.financialItem}>
                  <View
                    style={[
                      styles.financialBadge,
                      styles.financialBadgePending,
                    ]}
                  >
                    <Ionicons name="time-outline" size={20} color="#F59E0B" />
                  </View>
                  <View style={styles.financialItemInfo}>
                    <Text style={styles.financialValue}>
                      {financialSummary.pending}
                    </Text>
                    <Text style={styles.financialLabel}>Pendentes</Text>
                  </View>
                </View>
                <View style={styles.financialItem}>
                  <View
                    style={[
                      styles.financialBadge,
                      styles.financialBadgeOverdue,
                    ]}
                  >
                    <Ionicons name="alert-circle" size={20} color="#EF4444" />
                  </View>
                  <View style={styles.financialItemInfo}>
                    <Text style={styles.financialValue}>
                      {financialSummary.overdue}
                    </Text>
                    <Text style={styles.financialLabel}>Vencidas</Text>
                  </View>
                </View>
              </View>
            </Card>
          </TouchableOpacity>

          {/* Today's Classes */}
          {todayClasses.length > 0 && (
            <Card padding="medium" style={styles.classesCard}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Aulas de Hoje</Text>
                <TouchableOpacity
                  onPress={() => router.push('/(admin)/classes' as any)}
                >
                  <Text style={styles.seeAllText}>Ver todas</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.classesList}>
                {todayClasses.slice(0, 3).map((classOcc) => (
                  <TouchableOpacity
                    key={classOcc.id}
                    style={styles.classItem}
                    onPress={() => {
                      if (classOcc.class_id) {
                        router.push(
                          `/(admin)/classes/${classOcc.class_id}` as any
                        );
                      }
                    }}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={20}
                      color="#6B7280"
                    />
                    <View style={styles.classItemInfo}>
                      <Text style={styles.className}>
                        {classOcc.classes?.name || 'Aula'}
                      </Text>
                      <Text style={styles.classTime}>
                        {formatTime(classOcc.start_time)} -{' '}
                        {formatTime(classOcc.end_time)}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#9CA3AF"
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </Card>
          )}

          {/* Alerts - Minimal */}
          {overdueStudents.length > 0 && (
            <Card padding="medium" style={styles.alertCard}>
              <View style={styles.alertHeader}>
                <Ionicons name="alert-circle" size={24} color="#EF4444" />
                <View style={styles.alertInfo}>
                  <Text style={styles.alertTitle}>
                    {overdueStudents.length} fatura(s) vencida(s)
                  </Text>
                  <Text style={styles.alertDescription}>
                    Requer atenção imediata
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.alertButton}
                onPress={() => router.push('/(admin)/invoices' as any)}
              >
                <Text style={styles.alertButtonText}>Ver faturas</Text>
                <Ionicons name="arrow-forward" size={16} color="#EF4444" />
              </TouchableOpacity>
            </Card>
          )}

          {absentStudents.length > 0 && (
            <Card padding="medium" style={styles.alertCard}>
              <View style={styles.alertHeader}>
                <Ionicons name="people-outline" size={24} color="#F59E0B" />
                <View style={styles.alertInfo}>
                  <Text style={styles.alertTitle}>
                    {absentStudents.length} aluno(s) ausente(s)
                  </Text>
                  <Text style={styles.alertDescription}>
                    Mais de 14 dias sem presença
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.alertButton}
                onPress={() => router.push('/(admin)/students' as any)}
              >
                <Text style={styles.alertButtonText}>Ver alunos</Text>
                <Ionicons name="arrow-forward" size={16} color="#F59E0B" />
              </TouchableOpacity>
            </Card>
          )}
        </ScrollView>
      )}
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
  keyNumbers: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  keyNumberCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyNumberValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  keyNumberLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  keyNumberLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  keyNumberLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  financialCardTouchable: {
    marginBottom: 16,
  },
  financialCard: {
    backgroundColor: '#FFFFFF',
  },
  financialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  financialSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 16,
  },
  financialItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  financialBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  financialBadgePaid: {
    backgroundColor: '#F0FDF4',
  },
  financialBadgePending: {
    backgroundColor: '#FFFBEB',
  },
  financialBadgeOverdue: {
    backgroundColor: '#FEF2F2',
  },
  financialItemInfo: {
    alignItems: 'center',
  },
  financialValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  financialLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  classesCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  classesList: {
    gap: 12,
  },
  classItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  classItemInfo: {
    flex: 1,
  },
  className: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  classTime: {
    fontSize: 14,
    color: '#6B7280',
  },
  alertCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  alertInfo: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  alertDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  alertButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  alertButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#EF4444',
  },
});
