import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Card, Badge, EmptyState } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';

// Mock data - será substituído por hook real depois
const MOCK_CLASSES = [
  {
    id: '1',
    occurrence_date: '2025-01-20',
    start_time: '19:00',
    end_time: '20:30',
    classes: {
      id: 'class_1',
      name: 'Jiu-Jitsu Adulto',
      description: 'Aula de Jiu-Jitsu para adultos',
    },
  },
  {
    id: '2',
    occurrence_date: '2025-01-21',
    start_time: '19:00',
    end_time: '20:30',
    classes: {
      id: 'class_1',
      name: 'Jiu-Jitsu Adulto',
      description: 'Aula de Jiu-Jitsu para adultos',
    },
  },
  {
    id: '3',
    occurrence_date: '2025-01-22',
    start_time: '18:00',
    end_time: '19:00',
    classes: {
      id: 'class_2',
      name: 'Jiu-Jitsu Infantil',
      description: 'Aula de Jiu-Jitsu para crianças',
    },
  },
  {
    id: '4',
    occurrence_date: '2025-01-23',
    start_time: '19:00',
    end_time: '20:30',
    classes: {
      id: 'class_1',
      name: 'Jiu-Jitsu Adulto',
      description: 'Aula de Jiu-Jitsu para adultos',
    },
  },
  {
    id: '5',
    occurrence_date: '2025-01-24',
    start_time: '19:00',
    end_time: '20:30',
    classes: {
      id: 'class_1',
      name: 'Jiu-Jitsu Adulto',
      description: 'Aula de Jiu-Jitsu para adultos',
    },
  },
];

export default function ClassesScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const [selectedWeek, setSelectedWeek] = useState(0);

  // Mock check-ins - will be replaced with real data
  const mockCheckIns = ['1', '2']; // IDs of classes with check-in

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hoje';
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return 'Amanhã';
    }

    const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return weekdays[date.getDay()];
  };

  const formatFullDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long',
    });
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const groupClassesByDate = () => {
    const grouped: Record<string, typeof MOCK_CLASSES> = {};
    MOCK_CLASSES.forEach((classItem) => {
      const date = classItem.occurrence_date;
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(classItem);
    });
    return grouped;
  };

  const hasCheckedIn = (classId: string): boolean => {
    return mockCheckIns.includes(classId);
  };

  const isPast = (dateString: string, endTime: string): boolean => {
    const classEnd = new Date(`${dateString}T${endTime}`);
    return classEnd < new Date();
  };

  const groupedClasses = groupClassesByDate();
  const sortedDates = Object.keys(groupedClasses).sort();

  // Calculate week navigation
  const today = new Date();
  const currentWeekStart = new Date(today);
  currentWeekStart.setDate(today.getDate() - today.getDay()); // Sunday
  const weekStart = new Date(currentWeekStart);
  weekStart.setDate(currentWeekStart.getDate() + selectedWeek * 7);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const formatWeekRange = () => {
    return `${weekStart.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
    })} - ${weekEnd.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
    })}`;
  };

  return (
    <Screen style={styles.container}>
      <Header
        title="Aulas"
        showBackButton
        onBackPress={() => router.back()}
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Week Navigation */}
        <View style={styles.weekNavigation}>
          <TouchableOpacity
            style={styles.weekNavButton}
            onPress={() => setSelectedWeek(selectedWeek - 1)}
          >
            <Ionicons name="chevron-back" size={20} color="#111827" />
          </TouchableOpacity>
          <View style={styles.weekInfo}>
            <Text style={styles.weekText}>{formatWeekRange()}</Text>
            {selectedWeek !== 0 && (
              <TouchableOpacity
                onPress={() => setSelectedWeek(0)}
                style={styles.todayButton}
              >
                <Text style={styles.todayButtonText}>Hoje</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={styles.weekNavButton}
            onPress={() => setSelectedWeek(selectedWeek + 1)}
          >
            <Ionicons name="chevron-forward" size={20} color="#111827" />
          </TouchableOpacity>
        </View>

        {sortedDates.length === 0 ? (
          <EmptyState
            icon={
              <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
            }
            title="Nenhuma aula agendada"
            description="Não há aulas agendadas para este período."
          />
        ) : (
          sortedDates.map((date) => (
            <View key={date} style={styles.dateSection}>
              <View style={styles.dateHeader}>
                <Text style={styles.dateLabel}>{formatDate(date)}</Text>
                <Text style={styles.dateFull}>{formatFullDate(date)}</Text>
              </View>

              {groupedClasses[date].map((classItem) => {
                const checkedIn = hasCheckedIn(classItem.id);
                const past = isPast(
                  classItem.occurrence_date,
                  classItem.end_time
                );

                return (
                  <Card key={classItem.id} style={styles.classCard}>
                    <View style={styles.classHeader}>
                      <View style={styles.classInfo}>
                        <View style={styles.classNameRow}>
                          <Text style={styles.className}>
                            {classItem.classes.name}
                          </Text>
                          {checkedIn && (
                            <Badge
                              label="Check-in"
                              variant="success"
                              size="small"
                            />
                          )}
                          {past && !checkedIn && (
                            <Badge
                              label="Realizada"
                              variant="default"
                              size="small"
                            />
                          )}
                        </View>
                        <Text style={styles.classDescription}>
                          {classItem.classes.description}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.classTime}>
                      <Ionicons name="time-outline" size={16} color="#6B7280" />
                      <Text style={styles.timeText}>
                        {formatTime(classItem.start_time)} -{' '}
                        {formatTime(classItem.end_time)}
                      </Text>
                    </View>
                  </Card>
                );
              })}
            </View>
          ))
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
  weekNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  weekNavButton: {
    padding: 8,
  },
  weekInfo: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  weekText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  todayButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  todayButtonText: {
    fontSize: 12,
    color: '#6366F1',
    fontWeight: '600',
  },
  dateSection: {
    marginBottom: 24,
  },
  dateHeader: {
    marginBottom: 12,
  },
  dateLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  dateFull: {
    fontSize: 14,
    color: '#6B7280',
  },
  classCard: {
    marginBottom: 12,
  },
  classNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  classHeader: {
    marginBottom: 12,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  classDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  classTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: 14,
    color: '#6B7280',
  },
});
