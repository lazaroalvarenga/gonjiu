import React, { useState, useEffect } from 'react';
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
  LoadingBar,
  EmptyState,
  Avatar,
  Card,
} from '@gonjiu/ui';
import { useStudents } from '../../../hooks/useStudents';
import { apiRequest } from '../../../src/utils/apiClient';
import { Ionicons } from '@expo/vector-icons';

interface StudentWithStatus {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  subscriptionStatus: 'active' | 'past_due' | 'canceled' | 'unpaid' | null;
  hasOverdueInvoices: boolean;
}

export default function AdminStudentsListScreen() {
  const router = useRouter();
  const { students, loading: studentsLoading } = useStudents('student');
  const [studentsWithStatus, setStudentsWithStatus] = useState<
    StudentWithStatus[]
  >([]);
  const [loadingStatus, setLoadingStatus] = useState(true);

  // Fetch subscription and invoice status for each student
  useEffect(() => {
    const fetchStudentStatuses = async () => {
      if (students.length === 0) {
        setStudentsWithStatus([]);
        setLoadingStatus(false);
        return;
      }

      setLoadingStatus(true);
      try {
        const studentsData: StudentWithStatus[] = await Promise.all(
          students.map(async (student) => {
            try {
              // Fetch subscription
              const subscriptionRes = await apiRequest<any[]>(
                `/subscriptions?profileId=${student.id}`,
                { method: 'GET' }
              );

              let subscriptionStatus:
                | 'active'
                | 'past_due'
                | 'canceled'
                | 'unpaid'
                | null = null;
              if (subscriptionRes.ok && subscriptionRes.data) {
                const activeSub = subscriptionRes.data.find(
                  (s: any) => s.status === 'active' || s.status === 'past_due'
                );
                subscriptionStatus = activeSub?.status || null;
              }

              // Fetch invoices to check for overdue
              const invoicesRes = await apiRequest<any[]>(
                `/invoices?profileId=${student.id}`,
                { method: 'GET' }
              );

              let hasOverdueInvoices = false;
              if (invoicesRes.ok && invoicesRes.data) {
                hasOverdueInvoices = invoicesRes.data.some(
                  (inv: any) => inv.status === 'overdue'
                );
              }

              return {
                id: student.id,
                full_name: student.full_name,
                email: student.email,
                avatar_url: student.avatar_url,
                subscriptionStatus,
                hasOverdueInvoices,
              };
            } catch (err) {
              console.error(
                `Error fetching status for student ${student.id}:`,
                err
              );
              return {
                id: student.id,
                full_name: student.full_name,
                email: student.email,
                avatar_url: student.avatar_url,
                subscriptionStatus: null,
                hasOverdueInvoices: false,
              };
            }
          })
        );

        setStudentsWithStatus(studentsData);
      } catch (err) {
        console.error('Error fetching student statuses:', err);
        // Fallback to basic student data
        setStudentsWithStatus(
          students.map((s) => ({
            id: s.id,
            full_name: s.full_name,
            email: s.email,
            avatar_url: s.avatar_url,
            subscriptionStatus: null,
            hasOverdueInvoices: false,
          }))
        );
      } finally {
        setLoadingStatus(false);
      }
    };

    fetchStudentStatuses();
  }, [students]);

  const loading = studentsLoading || loadingStatus;

  const getEnrollmentStatus = (
    subscriptionStatus: string | null
  ): { text: string; color: string } => {
    if (!subscriptionStatus) {
      return { text: 'Sem matrícula', color: '#6B7280' };
    }
    switch (subscriptionStatus) {
      case 'active':
        return { text: 'Ativo', color: '#10B981' };
      case 'past_due':
        return { text: 'Atrasado', color: '#F59E0B' };
      case 'canceled':
        return { text: 'Cancelado', color: '#6B7280' };
      case 'unpaid':
        return { text: 'Não pago', color: '#EF4444' };
      default:
        return { text: 'Desconhecido', color: '#6B7280' };
    }
  };

  const getFinancialIndicator = (
    subscriptionStatus: string | null,
    hasOverdue: boolean
  ): { color: string; icon: string } => {
    if (hasOverdue) {
      return { color: '#EF4444', icon: 'alert-circle' };
    }
    if (subscriptionStatus === 'active') {
      return { color: '#10B981', icon: 'checkmark-circle' };
    }
    if (subscriptionStatus === 'past_due') {
      return { color: '#F59E0B', icon: 'time' };
    }
    return { color: '#6B7280', icon: 'ellipse-outline' };
  };

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Alunos"
          right={
            <TouchableOpacity
              onPress={() => router.push('/(admin)/students/new' as any)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="add-circle" size={28} color="#6366F1" />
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

  return (
    <Screen style={styles.container}>
      <Header
        title="Alunos"
        showBackButton
        onBackPress={() => router.back()}
        right={
          <TouchableOpacity
            onPress={() => router.push('/(admin)/students/new' as any)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="add-circle" size={28} color="#6366F1" />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {studentsWithStatus.length === 0 ? (
          <Card padding="large" style={styles.emptyCard}>
            <EmptyState
              icon={
                <Ionicons name="people-outline" size={48} color="#9CA3AF" />
              }
              title="Nenhum aluno cadastrado"
              description="Cadastre seu primeiro aluno para começar."
            />
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push('/(admin)/students/new' as any)}
            >
              <Ionicons name="add-circle" size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Adicionar aluno</Text>
            </TouchableOpacity>
          </Card>
        ) : (
          <View style={styles.studentsList}>
            {studentsWithStatus.map((student) => {
              const enrollmentStatus = getEnrollmentStatus(
                student.subscriptionStatus
              );
              const financialIndicator = getFinancialIndicator(
                student.subscriptionStatus,
                student.hasOverdueInvoices
              );

              return (
                <TouchableOpacity
                  key={student.id}
                  style={styles.studentRow}
                  onPress={() =>
                    router.push(`/(admin)/students/${student.id}` as any)
                  }
                  activeOpacity={0.7}
                >
                  <Avatar
                    src={student.avatar_url || undefined}
                    name={student.full_name}
                    size="large"
                  />
                  <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>{student.full_name}</Text>
                    <View style={styles.statusRow}>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: `${enrollmentStatus.color}15` },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            { color: enrollmentStatus.color },
                          ]}
                        >
                          {enrollmentStatus.text}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.financialIndicator,
                          { backgroundColor: `${financialIndicator.color}15` },
                        ]}
                      >
                        <Ionicons
                          name={financialIndicator.icon as any}
                          size={16}
                          color={financialIndicator.color}
                        />
                      </View>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                </TouchableOpacity>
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
  emptyCard: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#6366F1',
    borderRadius: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  studentsList: {
    gap: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    minHeight: 80,
  },
  studentInfo: {
    flex: 1,
    marginLeft: 12,
    gap: 8,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  financialIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
