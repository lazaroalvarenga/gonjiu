import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  Header,
  Card,
  LoadingBar,
  Avatar,
  Container,
  CompanyLogo,
  Text,
  Navigation,
  tokens,
  NextClass,
  QuickActions,
} from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useCompany } from '../../hooks/useCompany';
import {
  useDashboardMetrics,
  useOverdueStudents,
  useAbsentStudents,
} from '../../hooks/useReports';
import { useStudents } from '../../hooks/useStudents';
import { useNextClassOccurrence } from '../../hooks/useNextClassOccurrence';
import { formatRole } from '../../src/utils/formatters';
import { AdminDashboardAlerts } from '@/components/AdminDashboardAlerts';
import { FinancialWidget } from '@/components/FinancialWidget';
import CheckinsIllustration from '../../src/assets/checkins-illustration.png';
import InviteIcon from '../../src/assets/invite-user-illustration.png';

export default function AdminDashboardScreen() {
  const { user, avatarUrl } = useAuth();
  const { company } = useCompany();
  const router = useRouter();
  const { metrics, loading: metricsLoading } = useDashboardMetrics();
  const { students: overdueStudents } = useOverdueStudents();
  const { students: absentStudents } = useAbsentStudents();
  const { students: allStudents } = useStudents(6);
  const { nextClass } = useNextClassOccurrence();

  const loading = metricsLoading;

  if (loading || !user || !company) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#111827" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Header>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => router.push('/(admin)/settings')}>
              <CompanyLogo src={company.logo_url} />
            </TouchableOpacity>
            <TouchableOpacity
              style={{ marginLeft: -12 }}
              onPress={() => router.push('/(admin)/profile/edit')}
            >
              <Avatar src={avatarUrl} />
            </TouchableOpacity>
          </View>
          <View>
            <Text style={{ fontWeight: 500, fontSize: 18 }}>
              {user.full_name}
            </Text>
            <Text style={{ fontSize: 12, color: '#6B7280' }}>
              {formatRole(user.role)}
            </Text>
          </View>
        </Header>
        <Container style={[{ paddingTop: 0 }]}>
          <NextClass
            class={nextClass}
            onPress={() => {
              if (nextClass?.id) {
                router.push(
                  `/(admin)/class-occurrences/${nextClass.id}` as any
                );
              }
            }}
          />
        </Container>
        <View style={{ paddingTop: 8 }}>
          <Text
            style={{
              paddingHorizontal: 16,
              fontSize: 14,
              color: tokens.colors.textSecondary,
            }}
          >
            Navegue por
          </Text>
          <Navigation
            role="admin"
            onItemPress={(route) => router.push(route as any)}
          />
        </View>
        <Container style={[{ gap: 16 }]}>
          {/* Financial Widget */}
          {metrics && (
            <FinancialWidget
              monthlyRevenue={metrics.monthlyRevenue || 0}
              previousMonthRevenue={metrics.previousMonthRevenue || 0}
              paidRevenue={metrics.paidRevenue || 0}
              pendingRevenue={metrics.pendingRevenue || 0}
              overdueRevenue={metrics.overdueRevenue || 0}
              previousMonthPaidRevenue={metrics.previousMonthPaidRevenue || 0}
              previousMonthPendingRevenue={
                metrics.previousMonthPendingRevenue || 0
              }
              previousMonthOverdueRevenue={
                metrics.previousMonthOverdueRevenue || 0
              }
              onPress={() => router.push('/(admin)/finance')}
            />
          )}
        </Container>
        <AdminDashboardAlerts
          overdueStudents={overdueStudents}
          absentStudents={absentStudents}
        />
        <QuickActions
          role="admin"
          onItemPress={(route) => router.push(route as any)}
        />
        <Container>
          <View style={styles.keyNumbers}>
            <View style={{ flex: 1, flexDirection: 'row', gap: 16 }}>
              <Card
                padding="medium"
                style={styles.keyNumberCard}
                onPress={() => router.push('/(admin)/students' as any)}
              >
                {allStudents.length > 0 && (
                  <View style={styles.avatarsContainer}>
                    {allStudents.slice(0, 8).map((student, index) => (
                      <View
                        key={student.id}
                        style={[
                          styles.avatarWrapper,
                          { marginLeft: index > 0 ? -12 : 0 },
                        ]}
                      >
                        <Avatar
                          size="small"
                          src={student.avatar_url || undefined}
                        />
                      </View>
                    ))}
                  </View>
                )}
                <View style={styles.studentsInfo}>
                  <Text style={styles.keyNumberValue}>
                    {metrics?.totalStudents || 0}
                  </Text>
                  <Text style={styles.keyNumberLabel}>Alunos ativos</Text>
                </View>
              </Card>

              <Card
                padding="medium"
                style={styles.keyNumberCard}
                onPress={() => router.push('/(admin)/classes' as any)}
              >
                <Image
                  source={CheckinsIllustration}
                  style={styles.checkinsIllustration}
                />
                <Text style={styles.keyNumberLabel}>Check-ins</Text>
                <Text style={styles.keyNumberValue}>
                  {metrics?.totalCheckIns || 0}
                </Text>
              </Card>
            </View>
          </View>
        </Container>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EFEFEF',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  keyNumbers: {
    flexDirection: 'row',
    gap: 16,
  },
  keyNumberCard: {
    flex: 1,
    gap: 12,
  },
  avatarsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrapper: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
  },
  studentsInfo: {
    gap: 4,
  },
  keyNumberValue: {
    fontSize: tokens.fontSizes.large,
    lineHeight: 24,
    color: tokens.colors.text,
    fontWeight: '500',
  },
  keyNumberLabel: {
    fontSize: tokens.fontSizes.small,
    color: tokens.colors.textSecondary,
  },
  keyNumberLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: tokens.colors.text,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  alertCard: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  alertInfo: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  alertDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  alertButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  alertButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#EF4444',
  },
  checkinsIllustration: {
    width: 96,
    height: 96,
    position: 'absolute',
    bottom: 0,
    right: 12,
  },
  nextClassCard: {
    backgroundColor: '#FFFFFF',
  },
  nextClassHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nextClassLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: tokens.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  nextClassName: {
    fontSize: 20,
    fontWeight: '600',
    color: tokens.colors.text,
    marginBottom: 12,
  },
  nextClassDateTime: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  nextClassDateText: {
    fontSize: 14,
    color: tokens.colors.textSecondary,
    marginLeft: 8,
  },
});
