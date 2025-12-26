import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Card, LoadingBar } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useStudentHome } from '../../hooks/useStudentHome';
import { useInvoices } from '../../hooks/useInvoices';
import { PaymentHistoryCard } from '../../components/PaymentHistoryCard';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const { user, avatarUrl, signOut } = useAuth();
  const router = useRouter();
  const { subscription, loading: subscriptionLoading } = useStudentHome();
  const { invoices, loading: invoicesLoading } = useInvoices();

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

  const handleLogout = () => {
    Alert.alert('Sair', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  const enrollmentStatus = getEnrollmentStatus();

  if (subscriptionLoading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Perfil"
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

  return (
    <Screen style={styles.container}>
      <Header
        title="Perfil"
        showBackButton
        onBackPress={() => router.back()}
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Student Name */}
        <View style={styles.nameSection}>
          <Text style={styles.studentName}>
            {user?.full_name || user?.email || 'Usuário'}
          </Text>
          <Text style={styles.studentEmail}>{user?.email}</Text>
        </View>

        {/* Current Plan Summary */}
        {subscription && (
          <Card style={styles.planCard}>
            <View style={styles.planHeader}>
              <View style={styles.planInfo}>
                <Text style={styles.planLabel}>Plano atual</Text>
                <Text style={styles.planName}>
                  {subscription.prices?.products?.name || 'Plano'}
                </Text>
                {subscription.prices?.amount && (
                  <Text style={styles.planAmount}>
                    {formatCurrency(subscription.prices.amount)}
                  </Text>
                )}
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: enrollmentStatus.color },
                ]}
              >
                <Text style={styles.statusText}>{enrollmentStatus.text}</Text>
              </View>
            </View>
            {subscription.current_period_end && (
              <Text style={styles.planPeriod}>
                Próximo vencimento:{' '}
                {formatDate(subscription.current_period_end)}
              </Text>
            )}
          </Card>
        )}

        {/* Enrollment Status */}
        {!subscription && (
          <Card style={styles.statusCard}>
            <Text style={styles.statusLabel}>Status de matrícula</Text>
            <Text style={styles.statusValue}>{enrollmentStatus.text}</Text>
          </Card>
        )}

        {/* Payment History */}
        {user && (
          <PaymentHistoryCard
            invoices={invoices || []}
            loading={invoicesLoading}
            onInvoicePress={(invoice) => {
              router.push(`/(student)/invoices/${invoice.id}` as any);
            }}
          />
        )}

        {/* Quick Access */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acesso rápido</Text>
          <Card style={styles.accessCard}>
            <TouchableOpacity
              style={styles.accessItem}
              onPress={() => router.push('/(student)/invoices' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="receipt-outline" size={20} color="#6B7280" />
              <Text style={styles.accessItemText}>Faturas</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
            <View style={styles.accessDivider} />
            <TouchableOpacity
              style={styles.accessItem}
              onPress={() => router.push('/(student)/progress' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="trending-up-outline" size={20} color="#6B7280" />
              <Text style={styles.accessItemText}>Progresso</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
            <View style={styles.accessDivider} />
            <TouchableOpacity
              style={styles.accessItem}
              onPress={() => router.push('/(student)/support' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="help-circle-outline" size={20} color="#6B7280" />
              <Text style={styles.accessItemText}>Suporte</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </Card>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações pessoais</Text>
          <Card style={styles.infoCard}>
            <TouchableOpacity
              style={styles.infoItem}
              onPress={() => router.push('/(student)/profile/edit' as any)}
              activeOpacity={0.7}
            >
              <Text style={styles.infoItemText}>Editar informações</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </Card>
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Sair</Text>
          </TouchableOpacity>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameSection: {
    marginBottom: 8,
  },
  studentName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  planCard: {
    padding: 16,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  planInfo: {
    flex: 1,
  },
  planLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  planName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  planAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  planPeriod: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusCard: {
    padding: 16,
  },
  statusLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  accessCard: {
    padding: 0,
    overflow: 'hidden',
  },
  accessItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  accessItemText: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  accessDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginLeft: 48,
  },
  infoCard: {
    padding: 0,
    overflow: 'hidden',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  infoItemText: {
    fontSize: 16,
    color: '#111827',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#EF4444',
  },
});
