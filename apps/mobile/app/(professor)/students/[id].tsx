import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen, Avatar, Header, LoadingBar, Card, Button } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useStudent } from '../../../hooks/useStudent';
import { Ionicons } from '@expo/vector-icons';

export default function ProfessorStudentDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  useAuth(); // Keep for auth context
  const {
    student,
    loading: studentLoading,
    error: studentError,
    refetch,
  } = useStudent(id || null);

  if (studentLoading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando aluno...</Text>
        </View>
      </Screen>
    );
  }

  if (studentError || !student) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Aluno"
          left={
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#111827" />
            </TouchableOpacity>
          }
        />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
          <Text style={styles.errorText}>
            {studentError || 'Aluno não encontrado'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={refetch}>
            <Text style={styles.retryButtonText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  const formatDate = (dateString: string | null): string => {
    if (!dateString) return 'Não informado';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <Screen style={styles.container}>
      <Header
        title="Aluno"
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Avatar Section */}
        <Card padding="medium" style={styles.avatarCard}>
          <View style={styles.avatarContainer}>
            <Avatar
              src={student.avatar_url || undefined}
              name={student.full_name}
              size="xlarge"
            />
          </View>
        </Card>

        {/* Student Info */}
        <Card padding="medium" style={styles.infoCard}>
          <View style={styles.infoSection}>
            <Text style={styles.label}>Nome completo</Text>
            <Text style={styles.value}>{student.full_name}</Text>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{student.email}</Text>
          </View>

          {student.phone && (
            <View style={styles.infoSection}>
              <Text style={styles.label}>Telefone</Text>
              <Text style={styles.value}>{student.phone}</Text>
            </View>
          )}

          {student.birth_date && (
            <View style={styles.infoSection}>
              <Text style={styles.label}>Data de nascimento</Text>
              <Text style={styles.value}>{formatDate(student.birth_date)}</Text>
            </View>
          )}
        </Card>

        {/* Actions */}
        <Card padding="medium" style={styles.actionsCard}>
          <View style={styles.actionsRow}>
            <Button
              title="Ver Progresso"
              onPress={() =>
                router.push(`/(professor)/students/${id}/progress` as any)
              }
              fullWidth
              variant="primary"
              icon={
                <Ionicons name="trophy-outline" size={20} color="#FFFFFF" />
              }
              style={styles.actionButton}
            />
            <Button
              title="Ver Histórico"
              onPress={() =>
                router.push(`/(professor)/students/${id}/history` as any)
              }
              fullWidth
              variant="secondary"
              icon={<Ionicons name="time-outline" size={20} color="#6366F1" />}
              style={styles.actionButton}
            />
          </View>
        </Card>

        {/* Note: Professor não pode editar alunos */}
        <View style={styles.noteContainer}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color="#6B7280"
          />
          <Text style={styles.noteText}>
            Apenas administradores podem editar dados dos alunos.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#6366F1',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    gap: 24,
  },
  avatarCard: {
    alignItems: 'center',
  },
  avatarContainer: {
    alignItems: 'center',
  },
  infoCard: {
    gap: 20,
  },
  actionsCard: {
    marginTop: 8,
  },
  actionsRow: {
    gap: 12,
  },
  actionButton: {
    marginBottom: 0,
  },
  infoSection: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  value: {
    fontSize: 16,
    color: '#111827',
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginTop: 8,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    color: '#6B7280',
  },
});
