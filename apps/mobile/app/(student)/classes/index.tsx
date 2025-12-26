import React, { useMemo, useState, useCallback } from 'react';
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
import { Screen, Header, EmptyState, LoadingBar } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useClasses } from '../../../hooks/useClasses';
import { Ionicons } from '@expo/vector-icons';

const DAYS_PER_LOAD = 30;

export default function ClassesScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const future = new Date(today);
    future.setDate(today.getDate() + DAYS_PER_LOAD);
    return future.toISOString().split('T')[0];
  });
  const [allClasses, setAllClasses] = useState<any[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // Get current date for start
  const startDateStr = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.toISOString().split('T')[0];
  }, []);

  // Fetch upcoming classes
  const {
    classes,
    loading: classesLoading,
    error: classesError,
    refetch,
  } = useClasses(startDateStr, endDate);

  // Merge new classes with existing ones, avoiding duplicates
  React.useEffect(() => {
    if (classes.length > 0) {
      setAllClasses((prev) => {
        const existingIds = new Set(prev.map((c) => c.id));
        const newClasses = classes.filter((c) => !existingIds.has(c.id));
        if (newClasses.length === 0) {
          setHasMore(false);
        }
        return [...prev, ...newClasses];
      });
      setLoadingMore(false);
    }
  }, [classes]);

  const onRefresh = async () => {
    setRefreshing(true);
    setAllClasses([]);
    setHasMore(true);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const future = new Date(today);
    future.setDate(today.getDate() + DAYS_PER_LOAD);
    setEndDate(future.toISOString().split('T')[0]);
    await refetch();
    setRefreshing(false);
  };

  const loadMore = useCallback(() => {
    if (loadingMore || !hasMore || classesLoading) return;

    setLoadingMore(true);
    const newEndDate = new Date(endDate);
    newEndDate.setDate(newEndDate.getDate() + DAYS_PER_LOAD);
    const newEndDateStr = newEndDate.toISOString().split('T')[0];
    setEndDate(newEndDateStr);
  }, [endDate, loadingMore, hasMore, classesLoading]);

  const handleScroll = useCallback(
    (event: any) => {
      const { layoutMeasurement, contentOffset, contentSize } =
        event.nativeEvent;
      const paddingToBottom = 200; // Load more when 200px from bottom
      const isCloseToBottom =
        layoutMeasurement.height + contentOffset.y >=
        contentSize.height - paddingToBottom;

      if (isCloseToBottom && hasMore && !loadingMore) {
        loadMore();
      }
    },
    [hasMore, loadingMore, loadMore]
  );

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hoje';
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return 'Amanhã';
    }

    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  // Filter only upcoming classes (including today) and sort chronologically
  const upcomingClasses = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Start of today
    return allClasses
      .filter((classItem) => {
        const classDate = new Date(classItem.occurrence_date);
        classDate.setHours(0, 0, 0, 0);
        // Include classes from today onwards
        return classDate >= now;
      })
      .sort((a, b) => {
        const dateA = new Date(`${a.occurrence_date}T${a.start_time}`);
        const dateB = new Date(`${b.occurrence_date}T${b.start_time}`);
        return dateA.getTime() - dateB.getTime();
      });
  }, [allClasses]);

  // Group by date with clear separation
  const groupedByDate = useMemo(() => {
    const grouped: Array<{
      date: string;
      dateLabel: string;
      classes: typeof upcomingClasses;
    }> = [];

    upcomingClasses.forEach((classItem) => {
      const dateStr = classItem.occurrence_date;
      const existingGroup = grouped.find((g) => g.date === dateStr);

      if (existingGroup) {
        existingGroup.classes.push(classItem);
      } else {
        grouped.push({
          date: dateStr,
          dateLabel: formatDate(dateStr),
          classes: [classItem],
        });
      }
    });

    return grouped;
  }, [upcomingClasses]);

  const isLoading = classesLoading && allClasses.length === 0;

  if (isLoading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Agenda"
          showBackButton
          onBackPress={() => router.back()}
          showAvatar
          avatarProps={{
            src: avatarUrl || undefined,
            name: user?.full_name || user?.email || '',
          }}
        />
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
        </View>
      </Screen>
    );
  }

  if (classesError && allClasses.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Agenda"
          showBackButton
          onBackPress={() => router.back()}
          showAvatar
          avatarProps={{
            src: avatarUrl || undefined,
            name: user?.full_name || user?.email || '',
          }}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar"
            description={classesError}
          />
          <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
            <Text style={styles.retryButtonText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title="Agenda"
        showBackButton
        onBackPress={() => router.back()}
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onScroll={handleScroll}
        scrollEventThrottle={400}
      >
        {groupedByDate.length === 0 ? (
          <EmptyState
            icon={
              <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
            }
            title="Nenhuma aula agendada"
            description="As aulas agendadas aparecerão aqui. Quando houver aulas disponíveis, elas serão exibidas nesta lista."
          />
        ) : (
          <>
            {groupedByDate.map((group) => (
              <View key={group.date} style={styles.daySection}>
                <Text style={styles.dayLabel}>{group.dateLabel}</Text>
                <View style={styles.classesList}>
                  {group.classes.map((classItem) => (
                    <TouchableOpacity
                      key={classItem.id}
                      style={styles.classCard}
                      onPress={() =>
                        router.push(`/(student)/classes/${classItem.id}` as any)
                      }
                      activeOpacity={0.7}
                    >
                      <View style={styles.classContent}>
                        <View style={styles.classMain}>
                          <Text style={styles.className}>
                            {classItem.classes?.name || 'Aula'}
                          </Text>
                          <Text style={styles.classTime}>
                            {formatTime(classItem.start_time)} -{' '}
                            {formatTime(classItem.end_time)}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}
            {loadingMore && (
              <View style={styles.loadingMoreContainer}>
                <ActivityIndicator size="small" color="#6B7280" />
                <Text style={styles.loadingMoreText}>
                  Carregando mais aulas...
                </Text>
              </View>
            )}
            {!hasMore && groupedByDate.length > 0 && (
              <View style={styles.endContainer}>
                <Text style={styles.endText}>Não há mais aulas agendadas</Text>
              </View>
            )}
          </>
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
    gap: 32,
    paddingBottom: 48,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    backgroundColor: '#000000',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  daySection: {
    marginBottom: 8,
  },
  dayLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  classesList: {
    gap: 8,
  },
  classCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  classContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  classMain: {
    flex: 1,
  },
  className: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  classTime: {
    fontSize: 14,
    color: '#6B7280',
  },
  loadingMoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 24,
  },
  loadingMoreText: {
    fontSize: 14,
    color: '#6B7280',
  },
  endContainer: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  endText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});
