import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  Header,
  Card,
  StatCard,
  LoadingBar,
  EmptyState,
} from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useProgress } from '../../hooks/useProgress';
import { Ionicons } from '@expo/vector-icons';

export default function ProgressScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const {
    currentGraduation,
    graduationHistory,
    monthlyStats,
    weeklyCheckIns,
    monthlyCheckIns,
    loading,
    error,
  } = useProgress();

  const totalWeeklyCheckIns = weeklyCheckIns.reduce(
    (sum, day) => sum + day.count,
    0
  );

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

  if (loading) {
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
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
          <Text style={styles.loadingText}>Carregando progresso...</Text>
        </View>
      </Screen>
    );
  }

  if (error && !currentGraduation && graduationHistory.length === 0) {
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
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar progresso"
            description={error}
          />
        </View>
      </Screen>
    );
  }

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
        {currentGraduation ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Graduação Atual</Text>
            <View style={styles.graduationCard}>
              <View
                style={[
                  styles.beltCircle,
                  {
                    backgroundColor: getBeltColor(
                      currentGraduation.graduation_levels.belt_color
                    ),
                    borderColor:
                      currentGraduation.graduation_levels.belt_color === 'white'
                        ? '#E5E7EB'
                        : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.beltText,
                    currentGraduation.graduation_levels.belt_color ===
                      'white' && styles.beltTextDark,
                  ]}
                >
                  {currentGraduation.graduation_levels.name}
                </Text>
              </View>
              <View style={styles.graduationInfo}>
                <Text style={styles.graduationDate}>
                  Desde {formatDate(currentGraduation.awarded_at)}
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Graduação Atual</Text>
            <Card style={styles.graduationCard}>
              <Ionicons name="trophy-outline" size={48} color="#9CA3AF" />
              <Text style={styles.noGraduationText}>
                Ainda não possui graduação
              </Text>
              <Text style={styles.noGraduationMotivation}>
                Continue treinando para conquistar sua primeira graduação! 💪
              </Text>
            </Card>
          </View>
        )}

        {/* Monthly Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estatísticas do Mês</Text>
          {monthlyStats.totalCheckIns === 0 ? (
            <Card style={styles.emptyStatsCard}>
              <Ionicons name="stats-chart-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyStatsTitle}>
                Comece a treinar para ver suas estatísticas
              </Text>
              <Text style={styles.emptyStatsDescription}>
                Faça check-in nas aulas para acompanhar seu progresso e
                frequência.
              </Text>
            </Card>
          ) : (
            <View style={styles.statsGrid}>
              <StatCard
                value={monthlyStats.totalCheckIns}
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
                value={`${monthlyStats.frequency}%`}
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
                value={monthlyStats.currentStreak}
                label="Sequência atual"
                icon={
                  <Ionicons name="flame-outline" size={24} color="#F59E0B" />
                }
              />
            </View>
          )}
        </View>

        {/* Weekly Attendance Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Presença Semanal</Text>
          <Card style={styles.chartCard}>
            <View style={styles.chartContainer}>
              {monthlyCheckIns.map((week, index) => {
                const maxCount = Math.max(
                  ...monthlyCheckIns.map((w) => w.count),
                  1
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
                <Text style={styles.weekStatValue}>{totalWeeklyCheckIns}</Text>
                <Text style={styles.weekStatLabel}>Check-ins</Text>
              </View>
              <View style={styles.weekStatDivider} />
              <View style={styles.weekStatItem}>
                <Text style={styles.weekStatValue}>
                  {Math.round((totalWeeklyCheckIns / 7) * 100)}%
                </Text>
                <Text style={styles.weekStatLabel}>Frequência</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Graduation History */}
        {graduationHistory.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Histórico de Graduações</Text>
            <View style={styles.historyList}>
              {graduationHistory.map((graduation) => (
                <View key={graduation.id} style={styles.historyItem}>
                  <View style={styles.historyIcon}>
                    <Ionicons name="trophy" size={20} color="#F59E0B" />
                  </View>
                  <View style={styles.historyContent}>
                    <Text style={styles.historyBelt}>
                      {graduation.graduation_levels.name}
                    </Text>
                    <Text style={styles.historyDate}>
                      {formatDate(graduation.awarded_at)}
                    </Text>
                    {graduation.notes && (
                      <Text style={styles.historyNotes}>
                        {graduation.notes}
                      </Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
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
  },
  noGraduationText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginTop: 16,
  },
  noGraduationMotivation: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
  emptyStatsCard: {
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  emptyStatsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  emptyStatsDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
  },
});
