import React from 'react';
import { View, StyleSheet, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Card, StatCard } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';

// Mock data - será substituído por hook real depois
const MOCK_CURRENT_GRADUATION = {
  id: 'grad_1',
  graduation_level_id: 'level_1',
  graduation_levels: {
    name: 'Branca',
    belt_color: 'white',
    degree: 2,
  },
  awarded_at: '2024-06-15T10:00:00Z',
  awarded_by: 'admin_1',
};

const MOCK_GRADUATION_HISTORY = [
  {
    id: 'grad_1',
    graduation_levels: {
      name: 'Branca',
      belt_color: 'white',
      degree: 2,
    },
    awarded_at: '2024-06-15T10:00:00Z',
    notes: 'Promovido após 6 meses de treino',
  },
  {
    id: 'grad_2',
    graduation_levels: {
      name: 'Branca',
      belt_color: 'white',
      degree: 1,
    },
    awarded_at: '2024-01-15T10:00:00Z',
    notes: 'Primeira graduação',
  },
];

const MOCK_CHECK_INS = [
  { date: '2025-01-15', count: 1 },
  { date: '2025-01-14', count: 1 },
  { date: '2025-01-13', count: 0 },
  { date: '2025-01-12', count: 1 },
  { date: '2025-01-11', count: 0 },
  { date: '2025-01-10', count: 1 },
  { date: '2025-01-09', count: 1 },
];

const TOTAL_CHECK_INS = MOCK_CHECK_INS.reduce((sum, day) => sum + day.count, 0);

// Mock monthly stats
const MOCK_MONTHLY_STATS = {
  totalCheckIns: 18,
  totalClasses: 20,
  frequency: 90,
  currentStreak: 5,
  longestStreak: 12,
};

// Mock monthly check-ins for chart
const MOCK_MONTHLY_CHECK_INS = [
  { week: 'Sem 1', count: 4 },
  { week: 'Sem 2', count: 5 },
  { week: 'Sem 3', count: 4 },
  { week: 'Sem 4', count: 5 },
];

export default function ProgressScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const getBeltColor = (beltColor: string) => {
    const colors: Record<string, string> = {
      white: '#FFFFFF',
      blue: '#3B82F6',
      purple: '#A855F7',
      brown: '#92400E',
      black: '#000000',
    };
    return colors[beltColor] || '#FFFFFF';
  };

  return (
    <Screen style={styles.container}>
      <Header
        title="Progresso"
        showBackButton
        onBackPress={() => router.back()}
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Current Graduation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Graduação Atual</Text>
          <View style={styles.graduationCard}>
            <View
              style={[
                styles.beltCircle,
                {
                  backgroundColor: getBeltColor(
                    MOCK_CURRENT_GRADUATION.graduation_levels.belt_color
                  ),
                  borderColor:
                    MOCK_CURRENT_GRADUATION.graduation_levels.belt_color ===
                    'white'
                      ? '#E5E7EB'
                      : 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  styles.beltText,
                  MOCK_CURRENT_GRADUATION.graduation_levels.belt_color ===
                    'white' && styles.beltTextDark,
                ]}
              >
                {MOCK_CURRENT_GRADUATION.graduation_levels.name}
              </Text>
              {MOCK_CURRENT_GRADUATION.graduation_levels.degree > 0 && (
                <Text
                  style={[
                    styles.degreeText,
                    MOCK_CURRENT_GRADUATION.graduation_levels.belt_color ===
                      'white' && styles.degreeTextDark,
                  ]}
                >
                  {MOCK_CURRENT_GRADUATION.graduation_levels.degree}º grau
                </Text>
              )}
            </View>
            <View style={styles.graduationInfo}>
              <Text style={styles.graduationDate}>
                Desde {formatDate(MOCK_CURRENT_GRADUATION.awarded_at)}
              </Text>
            </View>
          </View>
        </View>

        {/* Monthly Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estatísticas do Mês</Text>
          <View style={styles.statsGrid}>
            <StatCard
              value={MOCK_MONTHLY_STATS.totalCheckIns}
              label="Check-ins"
              icon={
                <Ionicons
                  name="checkmark-circle-outline"
                  size={24}
                  color="#6366F1"
                />
              }
            />
            <StatCard
              value={`${MOCK_MONTHLY_STATS.frequency}%`}
              label="Frequência"
              icon={
                <Ionicons
                  name="trending-up-outline"
                  size={24}
                  color="#10B981"
                />
              }
            />
            <StatCard
              value={MOCK_MONTHLY_STATS.currentStreak}
              label="Sequência atual"
              icon={<Ionicons name="flame-outline" size={24} color="#F59E0B" />}
            />
          </View>
        </View>

        {/* Weekly Attendance Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Presença Semanal</Text>
          <Card style={styles.chartCard}>
            <View style={styles.chartContainer}>
              {MOCK_MONTHLY_CHECK_INS.map((week, index) => {
                const maxCount = Math.max(
                  ...MOCK_MONTHLY_CHECK_INS.map((w) => w.count)
                );
                const height = maxCount > 0 ? (week.count / maxCount) * 100 : 0;

                return (
                  <View key={index} style={styles.chartBarContainer}>
                    <View style={styles.chartBarWrapper}>
                      <View
                        style={[styles.chartBar, { height: `${height}%` }]}
                      />
                    </View>
                    <Text style={styles.chartLabel}>{week.week}</Text>
                    <Text style={styles.chartValue}>{week.count}</Text>
                  </View>
                );
              })}
            </View>
          </Card>
        </View>

        {/* This Week Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Esta Semana</Text>
          <Card style={styles.weekStatsCard}>
            <View style={styles.weekStatsRow}>
              <View style={styles.weekStatItem}>
                <Text style={styles.weekStatValue}>{TOTAL_CHECK_INS}</Text>
                <Text style={styles.weekStatLabel}>Check-ins</Text>
              </View>
              <View style={styles.weekStatDivider} />
              <View style={styles.weekStatItem}>
                <Text style={styles.weekStatValue}>
                  {Math.round((TOTAL_CHECK_INS / 7) * 100)}%
                </Text>
                <Text style={styles.weekStatLabel}>Frequência</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Graduation History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Histórico de Graduações</Text>
          <View style={styles.historyList}>
            {MOCK_GRADUATION_HISTORY.map((graduation) => (
              <View key={graduation.id} style={styles.historyItem}>
                <View style={styles.historyIcon}>
                  <Ionicons name="trophy" size={20} color="#F59E0B" />
                </View>
                <View style={styles.historyContent}>
                  <Text style={styles.historyBelt}>
                    {graduation.graduation_levels.name}
                    {graduation.graduation_levels.degree > 0 &&
                      ` ${graduation.graduation_levels.degree}º grau`}
                  </Text>
                  <Text style={styles.historyDate}>
                    {formatDate(graduation.awarded_at)}
                  </Text>
                  {graduation.notes && (
                    <Text style={styles.historyNotes}>{graduation.notes}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>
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
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  graduationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  beltCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    marginBottom: 16,
  },
  beltText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
  },
  beltTextDark: {
    color: '#000000',
  },
  degreeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
    marginTop: 4,
  },
  degreeTextDark: {
    color: '#000000',
  },
  graduationInfo: {
    alignItems: 'center',
  },
  graduationDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  chartCard: {
    padding: 20,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    minHeight: 200,
    paddingVertical: 16,
  },
  chartBarContainer: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  chartBarWrapper: {
    width: '100%',
    height: 150,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  chartBar: {
    width: '80%',
    backgroundColor: '#6366F1',
    borderRadius: 4,
    minHeight: 4,
  },
  chartLabel: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
  },
  chartValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  weekStatsCard: {
    padding: 20,
  },
  weekStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  weekStatItem: {
    alignItems: 'center',
  },
  weekStatValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  weekStatLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  weekStatDivider: {
    width: 1,
    backgroundColor: '#E5E7EB',
  },
  historyList: {
    gap: 12,
  },
  historyItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
  },
  historyIcon: {
    marginRight: 12,
    justifyContent: 'center',
  },
  historyContent: {
    flex: 1,
  },
  historyBelt: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  historyNotes: {
    fontSize: 12,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
});
