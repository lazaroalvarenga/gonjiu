import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Screen,
  Header,
  Card,
  LoadingBar,
  EmptyState,
  Avatar,
} from '@gonjiu/ui';
import { useClassOccurrence } from '../../../../hooks/useClassOccurrence';
import { useAllCheckIns } from '../../../../hooks/useAllCheckIns';
import { useStudents } from '../../../../hooks/useStudents';
import { Ionicons } from '@expo/vector-icons';

export default function InstructorClassStudentsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    classOccurrence,
    loading: classLoading,
    error: classError,
  } = useClassOccurrence(id || null);
  const {
    checkIns,
    loading: checkInsLoading,
    refetch: refetchCheckIns,
  } = useAllCheckIns();
  const { students, loading: studentsLoading } = useStudents('student');
  const [markingPresence, setMarkingPresence] = useState<string | null>(null);

  // Filter students with active subscriptions (simplified - all students for now)
  const enrolledStudents = useMemo(() => {
    return students;
  }, [students]);

  // Check if student has checked in
  const hasCheckedIn = (studentId: string): boolean => {
    if (!id) return false;
    return checkIns.some(
      (ci) => ci.profile_id === studentId && ci.class_occurrence_id === id
    );
  };

  // Mark presence
  const handleMarkPresence = async (studentId: string) => {
    if (!id) return;

    setMarkingPresence(studentId);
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
      const response = await fetch(`${API_URL}/check-ins`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          class_occurrence_id: id,
          profile_id: studentId, // Professor can mark presence for students
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao marcar presença');
      }

      // Refresh check-ins
      await refetchCheckIns();
    } catch (err: any) {
      console.error('Error marking presence:', err);
      Alert.alert('Erro', err.message || 'Não foi possível marcar presença');
    } finally {
      setMarkingPresence(null);
    }
  };

  const loading = classLoading || checkInsLoading || studentsLoading;

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Alunos da Aula"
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

  if (classError || !classOccurrence) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Alunos da Aula"
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar aula"
            description={classError || 'Aula não encontrada'}
          />
        </View>
      </Screen>
    );
  }

  const className = classOccurrence.classes?.name || 'Aula';

  return (
    <Screen style={styles.container}>
      <Header
        title={className}
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {enrolledStudents.length === 0 ? (
          <Card padding="large" style={styles.emptyCard}>
            <EmptyState
              icon={
                <Ionicons name="people-outline" size={48} color="#9CA3AF" />
              }
              title="Nenhum aluno matriculado"
              description="Não há alunos com assinatura ativa."
            />
          </Card>
        ) : (
          <View style={styles.studentsList}>
            {enrolledStudents.map((student) => {
              const present = hasCheckedIn(student.id);

              return (
                <TouchableOpacity
                  key={student.id}
                  style={[
                    styles.studentRow,
                    present && styles.studentRowPresent,
                  ]}
                  onPress={() =>
                    router.push(
                      `/(professor)/classes/${id}/students/${student.id}/validate` as any
                    )
                  }
                  activeOpacity={0.7}
                >
                  <View style={styles.studentInfo}>
                    <Avatar
                      src={student.avatar_url || undefined}
                      name={student.full_name}
                      size="large"
                    />
                    <Text style={styles.studentName}>{student.full_name}</Text>
                  </View>
                  <View style={styles.presenceSection}>
                    {present ? (
                      <View style={styles.presentIndicator}>
                        <Ionicons
                          name="checkmark-circle"
                          size={28}
                          color="#10B981"
                        />
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.absentIndicator}
                        onPress={(e) => {
                          e.stopPropagation();
                          handleMarkPresence(student.id);
                        }}
                        disabled={markingPresence === student.id}
                        activeOpacity={0.7}
                      >
                        {markingPresence === student.id ? (
                          <ActivityIndicator size="small" color="#6366F1" />
                        ) : (
                          <Ionicons
                            name="ellipse-outline"
                            size={28}
                            color="#9CA3AF"
                          />
                        )}
                      </TouchableOpacity>
                    )}
                  </View>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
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
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    minHeight: 80,
  },
  studentRowPresent: {
    backgroundColor: '#F0FDF4',
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  presenceSection: {
    marginLeft: 16,
  },
  presentIndicator: {
    padding: 4,
  },
  absentIndicator: {
    padding: 4,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
  },
});
