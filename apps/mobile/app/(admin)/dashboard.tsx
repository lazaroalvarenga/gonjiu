import React from 'react';
import { Stack, Text, Button, Header, Avatar, Card } from '@gonjiu/ui';
import { StyleSheet, View, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { useStudents } from '../../hooks/useStudents';
import {
  useDashboardMetrics,
  useOverdueStudents,
  useAbsentStudents,
} from '../../hooks/useReports';
import { Ionicons } from '@expo/vector-icons';

export default function AdminDashboardScreen() {
  const { user, avatarUrl, signOut } = useAuth();
  const router = useRouter();
  const { students, loading: studentsLoading } = useStudents('student');
  const { metrics, loading: metricsLoading } = useDashboardMetrics();
  const { students: overdueStudents } = useOverdueStudents();
  const { students: absentStudents } = useAbsentStudents();

  return (
    <ScrollView style={{ flex: 1 }}>
      <Header
        title="Dashboard"
        right={
          <TouchableOpacity
            onPress={() => router.push('/(admin)/profile/edit')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Avatar
              src={avatarUrl || undefined}
              name={user?.full_name || user?.email || ''}
            />
          </TouchableOpacity>
        }
      />
      <Stack gap={24} style={styles.content}>
        <View style={styles.header}>
          <Text variant="heading">
            Olá, {user?.full_name?.split(' ')[0] || 'Admin'}! 👋
          </Text>
          <Text style={styles.subtitle}>Gerencie sua academia</Text>
        </View>

        {/* Navigation Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Navegue por</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.navigationContainer}
          >
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => router.push('/(admin)/students' as any)}
            >
              <Ionicons name="people" size={20} color="#111827" />
              <Text style={styles.navButtonText}>Alunos</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => router.push('/(admin)/classes' as any)}
            >
              <Ionicons name="calendar" size={20} color="#111827" />
              <Text style={styles.navButtonText}>Aulas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => router.push('/(admin)/products' as any)}
            >
              <Ionicons name="document-text" size={20} color="#111827" />
              <Text style={styles.navButtonText}>Planos</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => router.push('/(admin)/invoices' as any)}
            >
              <Ionicons name="receipt" size={20} color="#111827" />
              <Text style={styles.navButtonText}>Faturas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => router.push('/(admin)/subscriptions' as any)}
            >
              <Ionicons name="card" size={20} color="#111827" />
              <Text style={styles.navButtonText}>Assinaturas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => router.push('/(admin)/profile/edit' as any)}
            >
              <Ionicons name="settings" size={20} color="#111827" />
              <Text style={styles.navButtonText}>Configurações</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navButton} onPress={signOut}>
              <Ionicons name="log-out" size={20} color="#EF4444" />
              <Text style={[styles.navButtonText, styles.navButtonTextDanger]}>
                Sair
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ações rápidas</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(admin)/students' as any)}
            >
              <Ionicons name="people" size={32} color="#6366F1" />
              <Text style={styles.quickActionText}>Alunos</Text>
              {!studentsLoading && (
                <Text style={styles.quickActionCount}>{students.length}</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(admin)/classes' as any)}
            >
              <Ionicons name="calendar" size={32} color="#F59E0B" />
              <Text style={styles.quickActionText}>Aulas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(admin)/invoices' as any)}
            >
              <Ionicons name="receipt" size={32} color="#10B981" />
              <Text style={styles.quickActionText}>Faturas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(admin)/subscriptions' as any)}
            >
              <Ionicons name="card" size={32} color="#8B5CF6" />
              <Text style={styles.quickActionText}>Assinaturas</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estatísticas</Text>
          <Card padding="medium" style={styles.statsCard}>
            {metricsLoading ? (
              <Text style={styles.loadingText}>Carregando métricas...</Text>
            ) : metrics ? (
              <>
                <View style={styles.statRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {metrics.totalStudents}
                    </Text>
                    <Text style={styles.statLabel}>Alunos</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {metrics.activeSubscriptions}
                    </Text>
                    <Text style={styles.statLabel}>Assinaturas Ativas</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text
                      style={[
                        styles.statValue,
                        (metrics.overdueInvoices || 0) > 0 &&
                          styles.statValueWarning,
                      ]}
                    >
                      {metrics.overdueInvoices || 0}
                    </Text>
                    <Text style={styles.statLabel}>Faturas Vencidas</Text>
                  </View>
                </View>
                <View style={styles.statRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      R$ {(metrics.monthlyRevenue || 0).toFixed(2)}
                    </Text>
                    <Text style={styles.statLabel}>Receita Mensal</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text
                      style={[
                        styles.statValue,
                        (metrics.defaultRate || 0) > 20 &&
                          styles.statValueWarning,
                      ]}
                    >
                      {(metrics.defaultRate || 0).toFixed(1)}%
                    </Text>
                    <Text style={styles.statLabel}>Taxa Inadimplência</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {metrics.averageAttendance.toFixed(0)}%
                    </Text>
                    <Text style={styles.statLabel}>Frequência Média</Text>
                  </View>
                </View>
              </>
            ) : (
              <Text style={styles.loadingText}>Erro ao carregar métricas</Text>
            )}
          </Card>
        </View>

        {/* Inadimplentes Card */}
        {overdueStudents.length > 0 && (
          <View style={styles.section}>
            <Card padding="medium" style={styles.alertCard}>
              <View style={styles.alertHeader}>
                <Ionicons name="cash-outline" size={24} color="#EF4444" />
                <Text style={styles.alertTitle}>Pagamentos pendentes</Text>
              </View>
              <Text style={styles.alertDescription}>
                Existem {overdueStudents.length} aluno
                {overdueStudents.length > 1 ? 's' : ''} com débitos. Nós já
                enviamos a cobrança automática mas fique atento para não deixar
                este número crescer.
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.studentsAvatars}
              >
                {overdueStudents.slice(0, 6).map((student) => (
                  <TouchableOpacity
                    key={student.id}
                    onPress={() =>
                      router.push(`/(admin)/students/${student.id}` as any)
                    }
                  >
                    <Avatar
                      src={student.avatar_url || undefined}
                      name={student.full_name}
                      size="small"
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity
                style={styles.seeAllButton}
                onPress={() => router.push('/(admin)/invoices' as any)}
              >
                <Text style={styles.seeAllButtonText}>Ver faturas</Text>
                <Ionicons name="arrow-forward" size={16} color="#6366F1" />
              </TouchableOpacity>
            </Card>
          </View>
        )}

        {/* Ausentes Card */}
        {absentStudents.length > 0 && (
          <View style={styles.section}>
            <Card padding="medium" style={styles.alertCard}>
              <View style={styles.alertHeader}>
                <Ionicons name="warning-outline" size={24} color="#F59E0B" />
                <Text style={styles.alertTitle}>Precisa da sua atenção</Text>
              </View>
              <Text style={styles.alertDescription}>
                Você tem {absentStudents.length} aluno
                {absentStudents.length > 1 ? 's' : ''} em risco, com mais de 14
                dias sem participar de aulas.
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.studentsAvatars}
              >
                {absentStudents.slice(0, 6).map((student) => (
                  <TouchableOpacity
                    key={student.id}
                    onPress={() =>
                      router.push(`/(admin)/students/${student.id}` as any)
                    }
                  >
                    <Avatar
                      src={student.avatar_url || undefined}
                      name={student.full_name}
                      size="small"
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity
                style={styles.seeAllButton}
                onPress={() => router.push('/(admin)/students' as any)}
              >
                <Text style={styles.seeAllButtonText}>
                  Convidar para próxima aula
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#6366F1" />
              </TouchableOpacity>
            </Card>
          </View>
        )}

        {/* Recent Actions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Últimos alunos</Text>
            <TouchableOpacity
              onPress={() => router.push('/(admin)/students' as any)}
            >
              <Text style={styles.seeAllText}>Ver todos</Text>
            </TouchableOpacity>
          </View>
          {studentsLoading ? (
            <Card padding="medium">
              <Text style={styles.loadingText}>Carregando...</Text>
            </Card>
          ) : students.length === 0 ? (
            <Card padding="medium" style={styles.emptyCard}>
              <Ionicons name="people-outline" size={32} color="#9CA3AF" />
              <Text style={styles.emptyText}>Nenhum aluno cadastrado</Text>
              <Button
                title="Cadastrar primeiro aluno"
                onPress={() => router.push('/(admin)/students/new' as any)}
                variant="primary"
                style={styles.emptyButton}
              />
            </Card>
          ) : (
            <Card padding="medium" style={styles.recentCard}>
              {students.slice(0, 5).map((student) => (
                <TouchableOpacity
                  key={student.id}
                  style={styles.recentItem}
                  onPress={() =>
                    router.push(`/(admin)/students/${student.id}` as any)
                  }
                >
                  <Avatar
                    src={student.avatar_url || undefined}
                    name={student.full_name}
                    size="small"
                  />
                  <View style={styles.recentItemInfo}>
                    <Text style={styles.recentItemName}>
                      {student.full_name}
                    </Text>
                    <Text style={styles.recentItemEmail}>{student.email}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                </TouchableOpacity>
              ))}
            </Card>
          )}
        </View>

        <View style={styles.logoutContainer}>
          <Button
            title="Sair"
            onPress={signOut}
            variant="secondary"
            fullWidth
          />
        </View>
      </Stack>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  header: {
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  quickActionCount: {
    fontSize: 12,
    color: '#6B7280',
  },
  statsCard: {
    backgroundColor: '#F9FAFB',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statValueWarning: {
    color: '#EF4444',
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  loadingText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    gap: 12,
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: 8,
  },
  recentCard: {
    gap: 12,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  recentItemInfo: {
    flex: 1,
  },
  recentItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  recentItemEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  dashboardContent: {
    padding: 24,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  logoutContainer: {
    marginTop: 32,
  },
  navigationContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 24,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 44,
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  navButtonTextDanger: {
    color: '#EF4444',
  },
  alertCard: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  alertDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  studentsAvatars: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
  },
  seeAllButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
});
