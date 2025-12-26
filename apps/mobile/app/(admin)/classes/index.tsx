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
import { Screen, Header, LoadingBar, EmptyState, Badge } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useAdminClasses } from '../../../hooks/useAdminClasses';
import { Ionicons } from '@expo/vector-icons';

const DAYS_OF_WEEK = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
];

export default function AdminClassesScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { classes, loading, error, refetch } = useAdminClasses();

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Aulas"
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

  if (error && classes.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Aulas"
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
          <TouchableOpacity style={styles.retryButton} onPress={refetch}>
            <Text style={styles.retryButtonText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title="Aulas"
        showBackButton
        onBackPress={() => router.back()}
        right={
          <TouchableOpacity
            onPress={() => router.push('/(admin)/classes/new' as any)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="add-circle" size={28} color="#6366F1" />
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {classes.length === 0 ? (
          <EmptyState
            icon={
              <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
            }
            title="Nenhuma aula cadastrada"
            description="Cadastre sua primeira aula para começar."
          />
        ) : (
          <View style={styles.classesList}>
            {classes.map((classItem) => (
              <TouchableOpacity
                key={classItem.id}
                style={styles.classCard}
                onPress={() =>
                  router.push(`/(admin)/classes/${classItem.id}` as any)
                }
                activeOpacity={0.7}
              >
                <View style={styles.classHeader}>
                  <View style={styles.classInfo}>
                    <View style={styles.classNameRow}>
                      <Text style={styles.className}>{classItem.name}</Text>
                      <Badge
                        label={classItem.active ? 'Ativa' : 'Inativa'}
                        variant={classItem.active ? 'success' : 'default'}
                        size="small"
                      />
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                </View>

                <View style={styles.classDetails}>
                  <View style={styles.scheduleRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={16}
                      color="#6B7280"
                    />
                    <Text style={styles.scheduleText}>
                      {DAYS_OF_WEEK[classItem.day_of_week]}
                    </Text>
                  </View>
                  <View style={styles.scheduleRow}>
                    <Ionicons name="time-outline" size={16} color="#6B7280" />
                    <Text style={styles.scheduleText}>
                      {formatTime(classItem.start_time)} -{' '}
                      {formatTime(classItem.end_time)}
                    </Text>
                  </View>
                  {/* Instructor placeholder - to be implemented when instructor assignment is available */}
                  <View style={styles.scheduleRow}>
                    <Ionicons name="person-outline" size={16} color="#6B7280" />
                    <Text style={styles.scheduleText}>Sem instrutor</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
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
  scrollView: {
    flex: 1,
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
    gap: 24,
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
  classesList: {
    gap: 12,
  },
  classCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
  classNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  className: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  classDetails: {
    gap: 8,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scheduleText: {
    fontSize: 14,
    color: '#6B7280',
  },
});
