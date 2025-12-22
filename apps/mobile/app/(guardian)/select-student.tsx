import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Avatar, LoadingBar, EmptyState } from '@gonjiu/ui';
import { useGuardianStudents } from '../../hooks/useGuardianStudents';
import { useStudentContext } from '../../contexts/StudentContext';
import { Ionicons } from '@expo/vector-icons';

export default function SelectStudentScreen() {
  const router = useRouter();
  const { students, loading, error } = useGuardianStudents();
  const { setSelectedStudent } = useStudentContext();

  const handleSelectStudent = (student: {
    id: string;
    full_name: string;
    email: string;
    avatar_url?: string | null;
  }) => {
    setSelectedStudent(student);
    router.push('/(guardian)/home' as any);
  };

  if (loading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando alunos...</Text>
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen style={styles.container}>
        <Header title="Selecionar Aluno" />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color="#EF4444" />
          <Text style={styles.errorTitle}>Erro ao carregar alunos</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </Screen>
    );
  }

  if (students.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header title="Selecionar Aluno" />
        <View style={styles.emptyContainer}>
          <EmptyState
            icon="people-outline"
            title="Nenhum aluno vinculado"
            description="Você ainda não possui alunos vinculados à sua conta. Entre em contato com a administração da escola."
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header title="Selecionar Aluno" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Selecione o aluno</Text>
          <Text style={styles.subtitle}>
            Escolha qual aluno você deseja visualizar
          </Text>

          <View style={styles.studentsList}>
            {students.map((item) => {
              const student = item.student || {
                id: item.student_id,
                full_name: 'Aluno',
                email: '',
                avatar_url: null,
              };

              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.studentCard}
                  onPress={() => handleSelectStudent(student)}
                  activeOpacity={0.7}
                >
                  <Avatar
                    src={student.avatar_url || undefined}
                    name={student.full_name}
                    size="large"
                  />
                  <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>{student.full_name}</Text>
                    {student.email && (
                      <Text style={styles.studentEmail}>{student.email}</Text>
                    )}
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="#9CA3AF" />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
  },
  studentsList: {
    gap: 12,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 16,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
});
