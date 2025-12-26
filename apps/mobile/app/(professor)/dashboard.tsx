import React from 'react';
import { Stack, Text, Header, Avatar, Card } from '@gonjiu/ui';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { useStudents } from '../../hooks/useStudents';
import { useAdminClasses } from '../../hooks/useAdminClasses';
import { useAllCheckIns } from '../../hooks/useAllCheckIns';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function ProfessorDashboardScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const {
    students,
    loading: studentsLoading,
    refetch: refetchStudents,
  } = useStudents('student');
  const {
    classes,
    loading: classesLoading,
    refetch: refetchClasses,
  } = useAdminClasses(true);
  const {
    checkIns,
    loading: checkInsLoading,
    refetch: refetchCheckIns,
  } = useAllCheckIns();

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchStudents(), refetchClasses(), refetchCheckIns()]);
    setRefreshing(false);
  };

  // Get today's check-ins
  const todayCheckIns = checkIns.filter((ci) => {
    const checkInDate = new Date(ci.checked_in_at);
    const today = new Date();
    return (
      checkInDate.getDate() === today.getDate() &&
      checkInDate.getMonth() === today.getMonth() &&
      checkInDate.getFullYear() === today.getFullYear()
    );
  });

  // Get active classes count
  const activeClasses = classes.filter((c) => c.active);

  return (
    <ScrollView
      style={{ flex: 1 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Header
        title="Dashboard"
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
      <Stack gap={24} style={styles.content}>
        <View style={styles.header}>
          <Text variant="heading">
            Olá, {user?.full_name?.split(' ')[0] || 'Professor'}! 👋
          </Text>
          <Text style={styles.subtitle}>Gerencie suas aulas e alunos</Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ações rápidas</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(professor)/students' as any)}
            >
              <Ionicons name="people" size={32} color="#6366F1" />
              <Text style={styles.quickActionText}>Alunos</Text>
              {!studentsLoading && (
                <Text style={styles.quickActionCount}>{students.length}</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(professor)/classes' as any)}
            >
              <Ionicons name="calendar" size={32} color="#10B981" />
              <Text style={styles.quickActionText}>Aulas</Text>
              {!classesLoading && (
                <Text style={styles.quickActionCount}>
                  {activeClasses.length}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(professor)/check-ins' as any)}
            >
              <Ionicons name="checkmark-circle" size={32} color="#F59E0B" />
              <Text style={styles.quickActionText}>Check-ins</Text>
              {!checkInsLoading && (
                <Text style={styles.quickActionCount}>
                  {todayCheckIns.length}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(professor)/reports' as any)}
            >
              <Ionicons name="bar-chart" size={32} color="#8B5CF6" />
              <Text style={styles.quickActionText}>Relatórios</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estatísticas</Text>
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <View style={styles.statContent}>
                <Ionicons name="people-outline" size={24} color="#6366F1" />
                <View style={styles.statText}>
                  <Text style={styles.statValue}>
                    {studentsLoading ? '...' : students.length}
                  </Text>
                  <Text style={styles.statLabel}>Alunos cadastrados</Text>
                </View>
              </View>
            </Card>

            <Card style={styles.statCard}>
              <View style={styles.statContent}>
                <Ionicons name="calendar-outline" size={24} color="#10B981" />
                <View style={styles.statText}>
                  <Text style={styles.statValue}>
                    {classesLoading ? '...' : activeClasses.length}
                  </Text>
                  <Text style={styles.statLabel}>Aulas ativas</Text>
                </View>
              </View>
            </Card>

            <Card style={styles.statCard}>
              <View style={styles.statContent}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={24}
                  color="#F59E0B"
                />
                <View style={styles.statText}>
                  <Text style={styles.statValue}>
                    {checkInsLoading ? '...' : todayCheckIns.length}
                  </Text>
                  <Text style={styles.statLabel}>Check-ins hoje</Text>
                </View>
              </View>
            </Card>
          </View>
        </View>

        {/* Recent Students */}
        {!studentsLoading && students.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Últimos alunos</Text>
              <TouchableOpacity
                onPress={() => router.push('/(professor)/students' as any)}
              >
                <Text style={styles.seeAllText}>Ver todos</Text>
              </TouchableOpacity>
            </View>
            {students.slice(0, 5).map((student) => (
              <TouchableOpacity
                key={student.id}
                onPress={() =>
                  router.push(`/(professor)/students/${student.id}` as any)
                }
              >
                <Card style={styles.studentCard}>
                  <View style={styles.studentInfo}>
                    <Avatar
                      src={student.avatar_url || undefined}
                      name={student.full_name}
                      size="large"
                    />
                    <View style={styles.studentDetails}>
                      <Text style={styles.studentName}>
                        {student.full_name}
                      </Text>
                      {student.email && (
                        <Text style={styles.studentEmail}>{student.email}</Text>
                      )}
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </Stack>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 24,
  },
  header: {
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  section: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginTop: 8,
  },
  quickActionCount: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  statsGrid: {
    gap: 12,
  },
  statCard: {
    padding: 16,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statText: {
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 8,
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  studentEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  seeAllText: {
    fontSize: 14,
    color: '#6366F1',
    fontWeight: '600',
  },
});
