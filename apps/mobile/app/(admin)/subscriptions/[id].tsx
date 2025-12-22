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
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Screen,
  Header,
  Card,
  Badge,
  LoadingBar,
  EmptyState,
  Button,
} from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useAdminSubscription } from '../../../hooks/useAdminSubscription';
import { useUpdateSubscription } from '../../../hooks/useUpdateSubscription';
import { SubscriptionStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

export default function EditSubscriptionScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    subscription,
    loading: subscriptionLoading,
    error: subscriptionError,
    refetch,
  } = useAdminSubscription(id || null);
  const { updateSubscription, loading: updatingSubscription } =
    useUpdateSubscription();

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
      month: 'long',
      year: 'numeric',
    });
  };

  const getStatusColor = (status: SubscriptionStatus) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'past_due':
        return 'warning';
      case 'canceled':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: SubscriptionStatus) => {
    switch (status) {
      case 'active':
        return 'Ativa';
      case 'past_due':
        return 'Vencida';
      case 'canceled':
        return 'Cancelada';
      default:
        return status;
    }
  };

  const handleCancelSubscription = () => {
    if (!subscription || !id) return;

    Alert.alert(
      'Cancelar assinatura',
      `Deseja cancelar a assinatura de ${subscription.profiles?.full_name || 'este aluno'}?`,
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim, cancelar',
          style: 'destructive',
          onPress: async () => {
            const result = await updateSubscription(id, {
              status: 'canceled',
            });

            if (result.success) {
              Alert.alert('Sucesso', 'Assinatura cancelada com sucesso!');
              await refetch();
            } else {
              Alert.alert(
                'Erro',
                result.error || 'Não foi possível cancelar a assinatura'
              );
            }
          },
        },
      ]
    );
  };

  const handleReactivateSubscription = () => {
    if (!subscription || !id) return;

    Alert.alert(
      'Reativar assinatura',
      `Deseja reativar a assinatura de ${subscription.profiles?.full_name || 'este aluno'}?`,
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim, reativar',
          onPress: async () => {
            const result = await updateSubscription(id, {
              status: 'active',
            });

            if (result.success) {
              Alert.alert('Sucesso', 'Assinatura reativada com sucesso!');
              await refetch();
            } else {
              Alert.alert(
                'Erro',
                result.error || 'Não foi possível reativar a assinatura'
              );
            }
          },
        },
      ]
    );
  };

  if (subscriptionLoading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando assinatura...</Text>
        </View>
      </Screen>
    );
  }

  if (subscriptionError || !subscription) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Assinatura"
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
            title="Erro ao carregar assinatura"
            description={subscriptionError || 'Assinatura não encontrada'}
          />
          <Button
            title="Tentar novamente"
            onPress={refetch}
            variant="secondary"
            style={styles.retryButton}
          />
        </View>
      </Screen>
    );
  }

  const loading = updatingSubscription;
  const isActive = subscription.status === 'active';
  const isCanceled = subscription.status === 'canceled';

  return (
    <Screen style={styles.container}>
      <Header
        title="Detalhes da Assinatura"
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
      />
      <LoadingBar visible={loading} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Status Badge */}
        <View style={styles.statusContainer}>
          <Badge
            label={getStatusText(subscription.status)}
            variant={getStatusColor(subscription.status)}
            size="large"
          />
        </View>

        {/* Subscription Details */}
        <Card padding="medium" style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Aluno</Text>
            <Text style={styles.detailValue}>
              {subscription.profiles?.full_name || 'Aluno desconhecido'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Email</Text>
            <Text style={styles.detailValue}>
              {subscription.profiles?.email || 'N/A'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Plano</Text>
            <Text style={styles.detailValue}>
              {subscription.prices?.products?.name || 'Plano desconhecido'}
            </Text>
          </View>
          {subscription.prices?.amount && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Valor</Text>
              <Text style={styles.detailValue}>
                {formatCurrency(subscription.prices.amount)}/mês
              </Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Período atual</Text>
            <Text style={styles.detailValue}>
              {formatDate(subscription.current_period_start)} até{' '}
              {formatDate(subscription.current_period_end)}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Criada em</Text>
            <Text style={styles.detailValue}>
              {formatDate(subscription.created_at)}
            </Text>
          </View>
        </Card>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          {isActive && (
            <Button
              title="Cancelar assinatura"
              onPress={handleCancelSubscription}
              disabled={loading}
              variant="secondary"
              fullWidth
              style={styles.actionButton}
            />
          )}
          {isCanceled && (
            <Button
              title="Reativar assinatura"
              onPress={handleReactivateSubscription}
              disabled={loading}
              fullWidth
              style={styles.actionButton}
            />
          )}
        </View>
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
    marginTop: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    gap: 24,
  },
  statusContainer: {
    alignItems: 'center',
  },
  detailsCard: {
    gap: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
  },
  actionsContainer: {
    gap: 12,
  },
  actionButton: {
    marginTop: 8,
  },
});
