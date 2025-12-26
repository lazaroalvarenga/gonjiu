import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  Header,
  LoadingBar,
  EmptyState,
  Badge,
  Button,
} from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useAdminSubscriptions } from '../../../hooks/useAdminSubscriptions';
import { SubscriptionStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

export default function AdminSubscriptionsScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { subscriptions, loading, error, refetch } = useAdminSubscriptions();
  const [filter, setFilter] = useState<
    'all' | 'active' | 'past_due' | 'canceled'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredSubscriptions = useMemo(() => {
    let filtered = subscriptions;

    // Filter by status
    if (filter !== 'all') {
      filtered = filtered.filter((sub) => sub.status === filter);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (sub) =>
          sub.profiles?.full_name.toLowerCase().includes(query) ||
          sub.profiles?.email.toLowerCase().includes(query) ||
          sub.prices?.products?.name.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [subscriptions, filter, searchQuery]);

  // Calculate summary stats
  const stats = useMemo(() => {
    const active = subscriptions.filter(
      (sub) => sub.status === 'active'
    ).length;
    const pastDue = subscriptions.filter(
      (sub) => sub.status === 'past_due'
    ).length;
    const canceled = subscriptions.filter(
      (sub) => sub.status === 'canceled'
    ).length;

    return { active, pastDue, canceled };
  }, [subscriptions]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando assinaturas...</Text>
        </View>
      </Screen>
    );
  }

  if (error && subscriptions.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Assinaturas"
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
            title="Erro ao carregar assinaturas"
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
        title="Assinaturas"
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
        right={
          <Button
            title="Nova"
            onPress={() => router.push('/(admin)/subscriptions/new' as any)}
            size="medium"
          />
        }
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Summary Stats */}
        {subscriptions.length > 0 && (
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.active}</Text>
              <Text style={styles.statLabel}>Ativas</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.pastDue}</Text>
              <Text style={styles.statLabel}>Vencidas</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.canceled}</Text>
              <Text style={styles.statLabel}>Canceladas</Text>
            </View>
          </View>
        )}

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color="#6B7280"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por aluno ou plano..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close-circle" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          )}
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
              Todas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'active' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('active')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'active' && styles.filterButtonTextActive,
              ]}
            >
              Ativas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'past_due' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('past_due')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'past_due' && styles.filterButtonTextActive,
              ]}
            >
              Vencidas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'canceled' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('canceled')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'canceled' && styles.filterButtonTextActive,
              ]}
            >
              Canceladas
            </Text>
          </TouchableOpacity>
        </View>

        {/* Subscriptions Count */}
        <View style={styles.countContainer}>
          <Text style={styles.countText}>
            {filteredSubscriptions.length}{' '}
            {filteredSubscriptions.length === 1 ? 'assinatura' : 'assinaturas'}
            {searchQuery &&
              ` encontrada${filteredSubscriptions.length !== 1 ? 's' : ''}`}
          </Text>
        </View>

        {/* Subscriptions List */}
        {filteredSubscriptions.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="card-outline" size={48} color="#9CA3AF" />}
            title={
              searchQuery
                ? 'Nenhuma assinatura encontrada'
                : filter === 'all'
                  ? 'Nenhuma assinatura cadastrada'
                  : `Nenhuma assinatura ${filter === 'active' ? 'ativa' : filter === 'past_due' ? 'vencida' : 'cancelada'}`
            }
            description={
              searchQuery
                ? 'Tente buscar com outros termos.'
                : 'Crie uma assinatura para um aluno para começar.'
            }
          />
        ) : (
          <View style={styles.subscriptionsList}>
            {filteredSubscriptions.map((subscription) => (
              <TouchableOpacity
                key={subscription.id}
                style={styles.subscriptionCard}
                onPress={() =>
                  router.push(
                    `/(admin)/subscriptions/${subscription.id}` as any
                  )
                }
                activeOpacity={0.7}
              >
                <View style={styles.subscriptionHeader}>
                  <View style={styles.subscriptionInfo}>
                    <Text style={styles.studentName}>
                      {subscription.profiles?.full_name || 'Aluno desconhecido'}
                    </Text>
                    <Text style={styles.planName}>
                      {subscription.prices?.products?.name ||
                        'Plano desconhecido'}
                    </Text>
                    {subscription.prices?.amount && (
                      <Text style={styles.subscriptionAmount}>
                        {formatCurrency(subscription.prices.amount)}/mês
                      </Text>
                    )}
                    <Text style={styles.subscriptionPeriod}>
                      Válida até {formatDate(subscription.current_period_end)}
                    </Text>
                  </View>
                  <View style={styles.subscriptionStatus}>
                    <Badge
                      label={getStatusText(subscription.status)}
                      variant={getStatusColor(subscription.status)}
                      size="small"
                    />
                  </View>
                </View>
              </TouchableOpacity>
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
    backgroundColor: '#FFFFFF',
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
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#6366F1',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  countContainer: {
    marginBottom: 16,
  },
  countText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  subscriptionsList: {
    gap: 12,
  },
  subscriptionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  subscriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  subscriptionInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  planName: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  subscriptionAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 4,
  },
  subscriptionPeriod: {
    fontSize: 12,
    color: '#6B7280',
  },
  subscriptionStatus: {
    marginLeft: 12,
  },
});
