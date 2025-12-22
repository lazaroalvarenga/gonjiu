import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Card, EmptyState, LoadingBar } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useGuardianCheckIns } from '../../hooks/useGuardianCheckIns';
import { useStudentContext } from '../../contexts/StudentContext';
import { Ionicons } from '@expo/vector-icons';

export default function GuardianCheckInsScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();
  const [filter, setFilter] = useState<'all' | 'week' | 'month'>('all');
  const { checkIns, loading, error, refetch } = useGuardianCheckIns();

  // Redirect if no student selected
  useEffect(() => {
    if (!selectedStudent) {
      router.replace('/(guardian)/select-student');
    }
  }, [selectedStudent, router]);

  if (!selectedStudent) {
    return null;
  }

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hoje';
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return 'Ontem';
    }

    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTimeRange = (startTime: string, endTime: string): string => {
    const start = startTime.split(':').slice(0, 2).join(':');
    const end = endTime.split(':').slice(0, 2).join(':');
    return `${start} - ${end}`;
  };

  const filteredCheckIns = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    const monthAgo = new Date(now);
    monthAgo.setMonth(now.getMonth() - 1);

    return checkIns.filter((checkIn) => {
      const checkInDate = new Date(checkIn.checked_in_at);
      if (filter === 'week') return checkInDate >= weekAgo;
      if (filter === 'month') return checkInDate >= monthAgo;
      return true;
    });
  }, [checkIns, filter]);

  const totalCheckIns = filteredCheckIns.length;
  const weekCheckIns = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    return checkIns.filter((checkIn) => {
      const checkInDate = new Date(checkIn.checked_in_at);
      return checkInDate >= weekAgo;
    }).length;
  }, [checkIns]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Check-ins - ${selectedStudent.full_name}`}
          showBackButton
          onBackPress={() => router.back()}
        />
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
          <Text style={styles.loadingText}>Carregando check-ins...</Text>
        </View>
      </Screen>
    );
  }

  if (error && checkIns.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Check-ins - ${selectedStudent.full_name}`}
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar check-ins"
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
        title={`Check-ins - ${selectedStudent.full_name}`}
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Student Context Banner */}
        <View style={styles.studentBanner}>
          <View style={styles.studentBannerContent}>
            <Text style={styles.studentBannerLabel}>Visualizando</Text>
            <Text style={styles.studentBannerName}>
              {selectedStudent.full_name}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(guardian)/select-student' as any)}
            style={styles.changeStudentButton}
          >
            <Ionicons name="swap-horizontal" size={16} color="#6366F1" />
            <Text style={styles.changeStudentText}>Trocar</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Summary */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{totalCheckIns}</Text>
            <Text style={styles.statLabel}>
              {filter === 'all'
                ? 'Total'
                : filter === 'week'
                  ? 'Esta semana'
                  : 'Este mês'}
            </Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{weekCheckIns}</Text>
            <Text style={styles.statLabel}>Esta semana</Text>
          </Card>
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'all' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'all' && styles.filterButtonTextActive,
              ]}
            >
              Todos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'week' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('week')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'week' && styles.filterButtonTextActive,
              ]}
            >
              Semana
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'month' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('month')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'month' && styles.filterButtonTextActive,
              ]}
            >
              Mês
            </Text>
          </TouchableOpacity>
        </View>

        {/* Check-ins List */}
        {filteredCheckIns.length === 0 ? (
          <EmptyState
            icon={
              <Ionicons
                name="checkmark-circle-outline"
                size={48}
                color="#9CA3AF"
              />
            }
            title="Nenhum check-in encontrado"
            description={`Não há check-ins registrados ${
              filter === 'all'
                ? ''
                : filter === 'week'
                  ? 'nesta semana'
                  : 'neste mês'
            }.`}
          />
        ) : (
          <View style={styles.checkInsList}>
            {filteredCheckIns.map((checkIn) => {
              const classOcc = checkIn.class_occurrences;
              const className = classOcc?.classes?.name || 'Aula';
              const occurrenceDate = classOcc?.occurrence_date || '';
              const startTime = classOcc?.start_time || '';
              const endTime = classOcc?.end_time || '';

              return (
                <Card key={checkIn.id} style={styles.checkInCard}>
                  <View style={styles.checkInHeader}>
                    <View style={styles.checkInInfo}>
                      <Text style={styles.checkInClassName}>{className}</Text>
                      {occurrenceDate && (
                        <Text style={styles.checkInDate}>
                          {formatDate(occurrenceDate)}
                        </Text>
                      )}
                    </View>
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color="#10B981"
                    />
                  </View>

                  <View style={styles.checkInDetails}>
                    {startTime && endTime && (
                      <View style={styles.checkInDetailRow}>
                        <Ionicons
                          name="time-outline"
                          size={16}
                          color="#6B7280"
                        />
                        <Text style={styles.checkInDetailText}>
                          {formatTimeRange(startTime, endTime)}
                        </Text>
                      </View>
                    )}
                    <View style={styles.checkInDetailRow}>
                      <Ionicons
                        name="checkmark-outline"
                        size={16}
                        color="#6B7280"
                      />
                      <Text style={styles.checkInDetailText}>
                        Check-in às {formatTime(checkIn.checked_in_at)}
                      </Text>
                    </View>
                  </View>
                </Card>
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
  },
  scrollContent: {
    padding: 24,
    gap: 24,
  },
  studentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  studentBannerContent: {
    flex: 1,
  },
  studentBannerLabel: {
    fontSize: 12,
    color: '#6366F1',
    fontWeight: '500',
    marginBottom: 2,
  },
  studentBannerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  changeStudentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  changeStudentText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6366F1',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#000000',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  checkInsList: {
    gap: 12,
  },
  checkInCard: {
    padding: 16,
  },
  checkInHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  checkInInfo: {
    flex: 1,
  },
  checkInClassName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  checkInDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  checkInDetails: {
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  checkInDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkInDetailText: {
    fontSize: 14,
    color: '#6B7280',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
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
    backgroundColor: '#000000',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
