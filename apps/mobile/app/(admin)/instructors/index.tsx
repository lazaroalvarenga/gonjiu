import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, LoadingBar, EmptyState, Badge } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useAdminClasses } from '../../../hooks/useAdminClasses';
import { apiRequest } from '../../../src/utils/apiClient';
import { Ionicons } from '@expo/vector-icons';

interface Instructor {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: 'professor';
  active?: boolean; // We'll determine this based on assigned classes
}

interface ClassWithInstructor {
  id: string;
  name: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  active: boolean;
  instructor_id?: string | null;
}

const DAYS_OF_WEEK = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
];

export default function AdminInstructorsScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { classes, loading: classesLoading } = useAdminClasses();
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch instructors (professors)
  useEffect(() => {
    const fetchInstructors = async () => {
      setLoading(true);
      try {
        const response = await apiRequest<Instructor[]>(
          '/profiles?role=professor',
          {
            method: 'GET',
          }
        );

        if (response.ok && response.data) {
          setInstructors(response.data);
        }
      } catch (err) {
        console.error('Error fetching instructors:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInstructors();
  }, []);

  // Get assigned classes for each instructor
  const instructorsWithClasses = useMemo(() => {
    return instructors.map((instructor) => {
      // TODO: When instructor_id is added to classes schema, filter by it
      // For now, we'll show that no classes are assigned
      const assignedClasses: ClassWithInstructor[] = [];
      const activeClasses = assignedClasses.filter((c) => c.active);

      return {
        ...instructor,
        assignedClasses,
        activeClassesCount: activeClasses.length,
        totalClassesCount: assignedClasses.length,
        isActive: activeClasses.length > 0,
      };
    });
  }, [instructors, classes]);

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const loadingState = loading || classesLoading;

  if (loadingState) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Instrutores"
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

  return (
    <Screen style={styles.container}>
      <Header
        title="Instrutores"
        showBackButton
        onBackPress={() => router.back()}
        right={
          <TouchableOpacity
            onPress={() => {
              // TODO: Navigate to create instructor when screen is created
              Alert.alert(
                'Adicionar Instrutor',
                'A funcionalidade de adicionar instrutor será implementada em breve.'
              );
            }}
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
        {instructorsWithClasses.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="people-outline" size={48} color="#9CA3AF" />}
            title="Nenhum instrutor cadastrado"
            description="Cadastre seu primeiro instrutor para começar."
          />
        ) : (
          <View style={styles.instructorsList}>
            {instructorsWithClasses.map((instructor) => (
              <TouchableOpacity
                key={instructor.id}
                style={styles.instructorCard}
                onPress={() => {
                  // TODO: Navigate to instructor details when screen is created
                  // For now, navigate to student details as placeholder
                  // router.push(`/(admin)/instructors/${instructor.id}` as any);
                }}
                activeOpacity={0.7}
              >
                <View style={styles.instructorHeader}>
                  <View style={styles.instructorInfo}>
                    <Text style={styles.instructorName}>
                      {instructor.full_name}
                    </Text>
                    <Text style={styles.instructorEmail}>
                      {instructor.email}
                    </Text>
                  </View>
                  <Badge
                    label={instructor.isActive ? 'Ativo' : 'Inativo'}
                    variant={instructor.isActive ? 'success' : 'default'}
                    size="small"
                  />
                </View>

                <View style={styles.classesInfo}>
                  <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                  <Text style={styles.classesText}>
                    {instructor.totalClassesCount === 0
                      ? 'Nenhuma aula atribuída'
                      : instructor.totalClassesCount === 1
                        ? '1 aula atribuída'
                        : `${instructor.totalClassesCount} aulas atribuídas`}
                  </Text>
                </View>

                {instructor.assignedClasses.length > 0 && (
                  <View style={styles.classesList}>
                    {instructor.assignedClasses.slice(0, 3).map((classItem) => (
                      <View key={classItem.id} style={styles.classItem}>
                        <Text style={styles.className}>{classItem.name}</Text>
                        <Text style={styles.classSchedule}>
                          {DAYS_OF_WEEK[classItem.day_of_week]} -{' '}
                          {formatTime(classItem.start_time)} às{' '}
                          {formatTime(classItem.end_time)}
                        </Text>
                      </View>
                    ))}
                    {instructor.assignedClasses.length > 3 && (
                      <Text style={styles.moreClasses}>
                        +{instructor.assignedClasses.length - 3} mais
                      </Text>
                    )}
                  </View>
                )}

                <View style={styles.cardFooter}>
                  <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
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
    backgroundColor: '#F9FAFB',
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
  instructorsList: {
    gap: 16,
  },
  instructorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  instructorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  instructorInfo: {
    flex: 1,
  },
  instructorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  instructorEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  classesInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  classesText: {
    fontSize: 14,
    color: '#6B7280',
  },
  classesList: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 8,
  },
  classItem: {
    gap: 4,
  },
  className: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  classSchedule: {
    fontSize: 12,
    color: '#6B7280',
  },
  moreClasses: {
    fontSize: 12,
    color: '#6366F1',
    fontWeight: '500',
    marginTop: 4,
  },
  cardFooter: {
    alignItems: 'flex-end',
    marginTop: 8,
  },
});
