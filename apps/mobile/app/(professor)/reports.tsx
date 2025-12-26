import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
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
import {
  useDashboardMetrics,
  useAttendanceReport,
} from '../../hooks/useReports';
import { Ionicons } from '@expo/vector-icons';

export default function ProfessorReportsScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance'>(
    'overview'
  );

  // Get current date range (last 30 days)
  const endDate = new Date().toISOString().split('T')[0];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);
  const startDateStr = startDate.toISOString().split('T')[0];

  const {
    metrics,
    loading: metricsLoading,
    error: metricsError,
    refetch: refetchMetrics,
  } = useDashboardMetrics();

  const {
    report: attendanceReport,
    loading: attendanceLoading,
    error: attendanceError,
    refetch: refetchAttendance,
  } = useAttendanceReport(startDateStr, endDate);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchMetrics(), refetchAttendance()]);
    setRefreshing(false);
  };

  if (metricsLoading && !metrics) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Relatórios"
          left={
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#111827" />
            </TouchableOpacity>
          }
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
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando relatórios...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title="Relatórios"
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'overview' && styles.tabActive]}
            onPress={() => setActiveTab('overview')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'overview' && styles.tabTextActive,
              ]}
            >
              Visão Geral
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'attendance' && styles.tabActive]}
            onPress={() => setActiveTab('attendance')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'attendance' && styles.tabTextActive,
              ]}
            >
              Frequência
            </Text>
          </TouchableOpacity>
        </View>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <View style={styles.tabContent}>
            {metricsError ? (
              <EmptyState
                icon={
                  <Ionicons
                    name="alert-circle-outline"
                    size={48}
                    color="#9CA3AF"
                  />
                }
                title="Erro ao carregar métricas"
                description={metricsError}
              />
            ) : (
              <View style={styles.metricsGrid}>
                <Card style={styles.metricCard}>
                  <View style={styles.metricContent}>
                    <Ionicons name="people-outline" size={32} color="#6366F1" />
                    <View style={styles.metricText}>
                      <Text style={styles.metricValue}>
                        {metrics?.totalStudents || 0}
                      </Text>
                      <Text style={styles.metricLabel}>Total de Alunos</Text>
                    </View>
                  </View>
                </Card>

                <Card style={styles.metricCard}>
                  <View style={styles.metricContent}>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={32}
                      color="#10B981"
                    />
                    <View style={styles.metricText}>
                      <Text style={styles.metricValue}>
                        {metrics?.activeSubscriptions || 0}
                      </Text>
                      <Text style={styles.metricLabel}>Assinaturas Ativas</Text>
                    </View>
                  </View>
                </Card>

                <Card style={styles.metricCard}>
                  <View style={styles.metricContent}>
                    <Ionicons
                      name="calendar-outline"
                      size={32}
                      color="#F59E0B"
                    />
                    <View style={styles.metricText}>
                      <Text style={styles.metricValue}>
                        {metrics?.averageAttendance
                          ? `${Math.round(metrics.averageAttendance)}%`
                          : '0%'}
                      </Text>
                      <Text style={styles.metricLabel}>Frequência Média</Text>
                    </View>
                  </View>
                </Card>
              </View>
            )}
          </View>
        )}

        {/* Attendance Tab */}
        {activeTab === 'attendance' && (
          <View style={styles.tabContent}>
            {attendanceLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6366F1" />
                <Text style={styles.loadingText}>Carregando frequência...</Text>
              </View>
            ) : attendanceError ? (
              <EmptyState
                icon={
                  <Ionicons
                    name="alert-circle-outline"
                    size={48}
                    color="#9CA3AF"
                  />
                }
                title="Erro ao carregar frequência"
                description={attendanceError}
              />
            ) : attendanceReport &&
              attendanceReport.students &&
              attendanceReport.students.length > 0 ? (
              <View style={styles.attendanceList}>
                <Card style={styles.summaryCard}>
                  <Text style={styles.summaryTitle}>
                    Resumo (últimos 30 dias)
                  </Text>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Total de check-ins:</Text>
                    <Text style={styles.summaryValue}>
                      {attendanceReport.totalCheckIns || 0}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Média por aluno:</Text>
                    <Text style={styles.summaryValue}>
                      {Math.round(
                        attendanceReport.averageCheckInsPerStudent || 0
                      )}
                    </Text>
                  </View>
                </Card>

                <Text style={styles.sectionTitle}>Frequência por Aluno</Text>
                {attendanceReport.students
                  .sort((a, b) => (b.count || 0) - (a.count || 0))
                  .map((item, index) => (
                    <Card key={index} style={styles.attendanceCard}>
                      <View style={styles.attendanceHeader}>
                        <View style={styles.attendanceInfo}>
                          <Text style={styles.attendanceName}>
                            {item.name || 'Aluno sem nome'}
                          </Text>
                          {item.email && (
                            <Text style={styles.attendanceEmail}>
                              {item.email}
                            </Text>
                          )}
                        </View>
                        <View style={styles.attendanceStats}>
                          <Text style={styles.attendanceCount}>
                            {item.count || 0}
                          </Text>
                          <Text style={styles.attendanceLabel}>check-ins</Text>
                        </View>
                      </View>
                    </Card>
                  ))}
              </View>
            ) : (
              <EmptyState
                icon={
                  <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
                }
                title="Nenhum dado de frequência"
                description="Não há check-ins registrados no período selecionado."
              />
            )}
          </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#6366F1',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  tabContent: {
    gap: 16,
  },
  metricsGrid: {
    gap: 12,
  },
  metricCard: {
    padding: 20,
  },
  metricContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  metricText: {
    flex: 1,
  },
  metricValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 8,
    marginBottom: 16,
  },
  attendanceList: {
    gap: 12,
  },
  summaryCard: {
    padding: 20,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  attendanceCard: {
    padding: 16,
  },
  attendanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  attendanceInfo: {
    flex: 1,
  },
  attendanceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  attendanceEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  attendanceStats: {
    alignItems: 'flex-end',
  },
  attendanceCount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#6366F1',
  },
  attendanceLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
});
