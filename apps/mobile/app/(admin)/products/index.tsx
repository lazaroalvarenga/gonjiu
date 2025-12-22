import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, LoadingBar, EmptyState, Badge, Button } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useAdminProducts } from '../../../hooks/useAdminProducts';
import { Product, Price } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

export interface ProductWithPrices extends Product {
  prices?: Price[];
}

export default function ProductsListScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const [filterActive, setFilterActive] = useState<boolean | undefined>(
    undefined
  );
  const { products, loading, error, refetch } = useAdminProducts(filterActive);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount / 100);
  };

  const filteredProducts = useMemo(() => {
    return products as ProductWithPrices[];
  }, [products]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando produtos...</Text>
        </View>
      </Screen>
    );
  }

  if (error && products.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Produtos"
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
            title="Erro ao carregar produtos"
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
        title="Produtos"
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
        right={
          <Button
            title="Novo"
            onPress={() => router.push('/(admin)/products/new' as any)}
            size="small"
          />
        }
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Filters */}
        <View style={styles.filtersContainer}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filterActive === undefined && styles.filterButtonActive,
            ]}
            onPress={() => setFilterActive(undefined)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterActive === undefined && styles.filterButtonTextActive,
              ]}
            >
              Todos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filterActive === true && styles.filterButtonActive,
            ]}
            onPress={() => setFilterActive(true)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterActive === true && styles.filterButtonTextActive,
              ]}
            >
              Ativos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filterActive === false && styles.filterButtonActive,
            ]}
            onPress={() => setFilterActive(false)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterActive === false && styles.filterButtonTextActive,
              ]}
            >
              Inativos
            </Text>
          </TouchableOpacity>
        </View>

        {/* Products Count */}
        <View style={styles.countContainer}>
          <Text style={styles.countText}>
            {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'produto' : 'produtos'}
          </Text>
        </View>

        {/* Products List */}
        {filteredProducts.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="cube-outline" size={48} color="#9CA3AF" />}
            title={
              filterActive === undefined
                ? 'Nenhum produto cadastrado'
                : filterActive
                  ? 'Nenhum produto ativo'
                  : 'Nenhum produto inativo'
            }
            description="Crie um produto para começar a vender planos."
          />
        ) : (
          <View style={styles.productsList}>
            {filteredProducts.map((product) => {
              const activePrices = (product.prices || []).filter(
                (p) => p.active
              );
              const minPrice = activePrices.length > 0
                ? Math.min(...activePrices.map((p) => p.amount))
                : null;

              return (
                <TouchableOpacity
                  key={product.id}
                  style={styles.productCard}
                  onPress={() =>
                    router.push(`/(admin)/products/${product.id}` as any)
                  }
                  activeOpacity={0.7}
                >
                  <View style={styles.productHeader}>
                    <View style={styles.productInfo}>
                      <Text style={styles.productName}>{product.name}</Text>
                      {product.description && (
                        <Text style={styles.productDescription} numberOfLines={2}>
                          {product.description}
                        </Text>
                      )}
                      {minPrice && (
                        <Text style={styles.productPrice}>
                          A partir de {formatCurrency(minPrice)}
                        </Text>
                      )}
                      {activePrices.length === 0 && (
                        <Text style={styles.noPriceText}>
                          Sem preços cadastrados
                        </Text>
                      )}
                    </View>
                    <View style={styles.productStatus}>
                      <Badge
                        label={product.active ? 'Ativo' : 'Inativo'}
                        variant={product.active ? 'success' : 'default'}
                        size="small"
                      />
                    </View>
                  </View>
                  <View style={styles.productFooter}>
                    <View style={styles.priceCount}>
                      <Ionicons
                        name="pricetag-outline"
                        size={16}
                        color="#6B7280"
                      />
                      <Text style={styles.priceCountText}>
                        {product.prices?.length || 0}{' '}
                        {(product.prices?.length || 0) === 1
                          ? 'preço'
                          : 'preços'}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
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
  productsList: {
    gap: 12,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
    marginTop: 4,
  },
  noPriceText: {
    fontSize: 14,
    color: '#F59E0B',
    fontStyle: 'italic',
    marginTop: 4,
  },
  productStatus: {
    marginLeft: 12,
  },
  productFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  priceCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priceCountText: {
    fontSize: 12,
    color: '#6B7280',
  },
});

