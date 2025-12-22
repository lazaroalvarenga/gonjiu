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
const MOCK_CHECK_INS = [
  {
    id: '1',
    class_occurrence_id: 'occ_1',
    checked_in_at: '2025-01-20T19:05:00Z',
    class_occurrences: {
      id: 'occ_1',
      occurrence_date: '2025-01-20',
      start_time: '19:00',
      end_time: '20:30',
      classes: {
        id: 'class_1',
        name: 'Jiu-Jitsu Adulto',
      },
    },
  },
  {
    id: '2',
    class_occurrence_id: 'occ_2',
    checked_in_at: '2025-01-18T19:02:00Z',
    class_occurrences: {
      id: 'occ_2',
      occurrence_date: '2025-01-18',
      start_time: '19:00',
      end_time: '20:30',
      classes: {
        id: 'class_1',
        name: 'Jiu-Jitsu Adulto',
      },
    },
  },
  {
    id: '3',
    class_occurrence_id: 'occ_3',
    checked_in_at: '2025-01-15T19:10:00Z',
    class_occurrences: {
      id: 'occ_3',
      occurrence_date: '2025-01-15',
      start_time: '19:00',
      end_time: '20:30',
      classes: {
        id: 'class_1',
        name: 'Jiu-Jitsu Adulto',
      },
    },
  },
  {
    id: '4',
    class_occurrence_id: 'occ_4',
    checked_in_at: '2025-01-13T19:00:00Z',
    class_occurrences: {
      id: 'occ_4',
      occurrence_date: '2025-01-13',
      start_time: '19:00',
      end_time: '20:30',
      classes: {
        id: 'class_1',
        name: 'Jiu-Jitsu Adulto',
      },
    },
  },
];

export default function CheckInsHistoryScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'week' | 'month'>('all');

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
    return `${startTime} - ${endTime}`;
  };

  const filterCheckIns = () => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    const monthAgo = new Date(now);
    monthAgo.setMonth(now.getMonth() - 1);

    return MOCK_CHECK_INS.filter((checkIn) => {
      const checkInDate = new Date(checkIn.checked_in_at);
      if (filter === 'week') return checkInDate >= weekAgo;
      if (filter === 'month') return checkInDate >= monthAgo;
      return true;
    });
  };

  const filteredCheckIns = filterCheckIns();

  const totalCheckIns = filteredCheckIns.length;
  const weekCheckIns = MOCK_CHECK_INS.filter((checkIn) => {
    const checkInDate = new Date(checkIn.checked_in_at);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return checkInDate >= weekAgo;
  }).length;

  return (
    <Screen style={styles.container}>
      <Header
        title="Histórico de Check-ins"
        showBackButton
        onBackPress={() => router.back()}
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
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
            {filteredCheckIns.map((checkIn) => (
              <Card key={checkIn.id} style={styles.checkInCard}>
                <View style={styles.checkInHeader}>
                  <View style={styles.checkInInfo}>
                    <Text style={styles.checkInClassName}>
                      {checkIn.class_occurrences.classes.name}
                    </Text>
                    <Text style={styles.checkInDate}>
                      {formatDate(checkIn.class_occurrences.occurrence_date)}
                    </Text>
                  </View>
                  <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                </View>

                <View style={styles.checkInDetails}>
                  <View style={styles.checkInDetailRow}>
                    <Ionicons name="time-outline" size={16} color="#6B7280" />
                    <Text style={styles.checkInDetailText}>
                      {formatTimeRange(
                        checkIn.class_occurrences.start_time,
                        checkIn.class_occurrences.end_time
                      )}
                    </Text>
                  </View>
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
  },
  scrollContent: {
    padding: 24,
    gap: 24,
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
});
