import React, { useState, useMemo } from 'react';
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

export default function ClassesListScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const [filterActive, setFilterActive] = useState<boolean | undefined>(
    undefined
  );
  const { classes, loading, error, refetch } = useAdminClasses(filterActive);

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const filteredClasses = useMemo(() => {
    return classes;
  }, [classes]);

  // Group classes by day of week
  const groupedClasses = useMemo(() => {
    const grouped: Record<number, typeof classes> = {};
    filteredClasses.forEach((classItem) => {
      const day = classItem.day_of_week;
      if (!grouped[day]) {
        grouped[day] = [];
      }
      grouped[day].push(classItem);
    });
    return grouped;
  }, [filteredClasses]);

  const sortedDays = useMemo(() => {
    return Object.keys(groupedClasses)
      .map(Number)
      .sort((a, b) => a - b);
  }, [groupedClasses]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando aulas...</Text>
        </View>
      </Screen>
    );
  }

  if (error && classes.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Aulas"
          left={
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#111827" />
            </TouchableOpacity>
          }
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
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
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
        {/* Filters */}
        <View style={styles.filtersContainer}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filterActive === undefined && styles.filterButtonActive,
            ]}
            onPress={() => setFilterActive(undefined)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterActive === undefined && styles.filterButtonTextActive,
              ]}
            >
              Todas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filterActive === true && styles.filterButtonActive,
            ]}
            onPress={() => setFilterActive(true)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterActive === true && styles.filterButtonTextActive,
              ]}
            >
              Ativas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filterActive === false && styles.filterButtonActive,
            ]}
            onPress={() => setFilterActive(false)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterActive === false && styles.filterButtonTextActive,
              ]}
            >
              Inativas
            </Text>
          </TouchableOpacity>
        </View>

        {/* Classes Count */}
        <View style={styles.countContainer}>
          <Text style={styles.countText}>
            {filteredClasses.length}{' '}
            {filteredClasses.length === 1 ? 'aula' : 'aulas'}
            {filterActive !== undefined &&
              ` ${filterActive ? 'ativa' : 'inativa'}${filteredClasses.length !== 1 ? 's' : ''}`}
          </Text>
        </View>

        {/* Classes List */}
        {filteredClasses.length === 0 ? (
          <EmptyState
            icon={
              <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
            }
            title={
              filterActive === undefined
                ? 'Nenhuma aula cadastrada'
                : filterActive
                  ? 'Nenhuma aula ativa'
                  : 'Nenhuma aula inativa'
            }
            description={
              filterActive === undefined
                ? 'Cadastre sua primeira aula para começar.'
                : filterActive
                  ? 'Todas as aulas estão inativas.'
                  : 'Todas as aulas estão ativas.'
            }
          />
        ) : (
          <View style={styles.classesList}>
            {sortedDays.map((day) => (
              <View key={day} style={styles.daySection}>
                <Text style={styles.dayLabel}>{DAYS_OF_WEEK[day]}</Text>
                {groupedClasses[day].map((classItem) => (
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
                        {classItem.description && (
                          <Text style={styles.classDescription}>
                            {classItem.description}
                          </Text>
                        )}
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color="#9CA3AF"
                      />
                    </View>
                    <View style={styles.classTime}>
                      <Ionicons name="time-outline" size={16} color="#6B7280" />
                      <Text style={styles.timeText}>
                        {formatTime(classItem.start_time)} -{' '}
                        {formatTime(classItem.end_time)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  countContainer: {
    marginBottom: 16,
  },
  countText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  classesList: {
    gap: 24,
  },
  daySection: {
    marginBottom: 8,
  },
  dayLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  classCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 12,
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
