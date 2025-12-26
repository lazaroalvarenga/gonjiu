import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Card, LoadingBar, Avatar } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useStudentContext } from '../../contexts/StudentContext';
import { useGuardianStudentHome } from '../../hooks/useGuardianStudentHome';
import { Ionicons } from '@expo/vector-icons';

export default function GuardianProfileScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();
  const { subscription, loading: subscriptionLoading } =
    useGuardianStudentHome();

  // Redirect if no student selected
  useEffect(() => {
    if (!selectedStudent) {
      router.replace('/(guardian)/select-student');
    }
  }, [selectedStudent, router]);

  if (!selectedStudent) {
    return null;
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getEnrollmentStatus = () => {
    if (!subscription) {
      return { text: 'Sem matrícula', color: '#6B7280' };
    }
    switch (subscription.status) {
      case 'active':
        return { text: 'Ativo', color: '#10B981' };
      case 'past_due':
        return { text: 'Atrasado', color: '#EF4444' };
      case 'canceled':
        return { text: 'Cancelado', color: '#6B7280' };
      case 'unpaid':
        return { text: 'Não pago', color: '#F59E0B' };
      default:
        return { text: subscription.status, color: '#6B7280' };
    }
  };

  const enrollmentStatus = getEnrollmentStatus();

  if (subscriptionLoading) {
    return (
      <Screen style={styles.container}>
        <Header
          title={`Perfil - ${selectedStudent.full_name}`}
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
        title={`Perfil - ${selectedStudent.full_name}`}
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Student Basic Info */}
        <Card padding="medium" style={styles.infoCard}>
          <View style={styles.studentHeader}>
            <Avatar
              src={selectedStudent.avatar_url || undefined}
              name={selectedStudent.full_name}
              size="large"
            />
            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>
                {selectedStudent.full_name}
              </Text>
              {selectedStudent.email && (
                <Text style={styles.studentEmail}>{selectedStudent.email}</Text>
              )}
              {selectedStudent.phone && (
                <Text style={styles.studentPhone}>{selectedStudent.phone}</Text>
              )}
            </View>
          </View>
        </Card>

        {/* Enrollment Status */}
        <Card padding="medium" style={styles.statusCard}>
          <Text style={styles.sectionLabel}>Status de matrícula</Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: enrollmentStatus.color },
              ]}
            >
              <Text style={styles.statusText}>{enrollmentStatus.text}</Text>
            </View>
          </View>
        </Card>

        {/* Current Plan */}
        {subscription && (
          <Card padding="medium" style={styles.planCard}>
            <Text style={styles.sectionLabel}>Plano atual</Text>
            <Text style={styles.planName}>
              {subscription.prices?.products?.name || 'Plano'}
            </Text>
            {subscription.prices?.amount && (
              <Text style={styles.planAmount}>
                {formatCurrency(subscription.prices.amount)}/mês
              </Text>
            )}
            {subscription.current_period_end && (
              <Text style={styles.planPeriod}>
                Próximo vencimento: {formatDate(subscription.current_period_end)}
              </Text>
            )}
          </Card>
        )}

        {/* Quick Links */}
        <Card padding="medium" style={styles.linksCard}>
          <Text style={styles.sectionLabel}>Acesso rápido</Text>
          <View style={styles.linksList}>
            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => router.push('/(guardian)/progress' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="trophy-outline" size={20} color="#6B7280" />
              <Text style={styles.linkText}>Progresso</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
            <View style={styles.linkDivider} />
            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => router.push('/(guardian)/check-ins' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="calendar-outline" size={20} color="#6B7280" />
              <Text style={styles.linkText}>Presença</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
            <View style={styles.linkDivider} />
            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => router.push('/(guardian)/invoices' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="receipt-outline" size={20} color="#6B7280" />
              <Text style={styles.linkText}>Faturas</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
        </Card>

        {/* Change Student */}
        <TouchableOpacity
          style={styles.changeStudentButton}
          onPress={() => router.push('/(guardian)/select-student' as any)}
          activeOpacity={0.7}
        >
          <Ionicons name="swap-horizontal" size={20} color="#6366F1" />
          <Text style={styles.changeStudentText}>Trocar aluno</Text>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
    gap: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
  },
  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  studentPhone: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  planCard: {
    backgroundColor: '#FFFFFF',
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  planAmount: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 4,
  },
  planPeriod: {
    fontSize: 14,
    color: '#6B7280',
  },
  linksCard: {
    backgroundColor: '#FFFFFF',
  },
  linksList: {
    gap: 0,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  linkText: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  linkDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginLeft: 32,
  },
  changeStudentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 8,
  },
  changeStudentText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6366F1',
  },
});

