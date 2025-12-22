import React, { useState, useEffect } from 'react';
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
  Button,
  Header,
  Input,
  LoadingBar,
  Card,
  Badge,
} from '@gonjiu/ui';
import { Switch } from 'react-native';
import { useAuth } from '../../../hooks/useAuth';
import { useAdminProduct } from '../../../hooks/useAdminProduct';
import { useUpdateProduct } from '../../../hooks/useUpdateProduct';
import { useCreatePrice } from '../../../hooks/useCreatePrice';
import { useUpdatePrice } from '../../../hooks/useUpdatePrice';
import { Price } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

export default function EditProductScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    product,
    loading: productLoading,
    error: productError,
    refetch,
  } = useAdminProduct(id || null);
  const { updateProduct, loading: updatingProduct } = useUpdateProduct();
  const { createPrice, loading: creatingPrice } = useCreatePrice();
  const { updatePrice, loading: updatingPrice } = useUpdatePrice();

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  // Price state
  const [editingPrice, setEditingPrice] = useState(false);
  const [newPriceAmount, setNewPriceAmount] = useState('');

  // Initialize form
  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setDescription(product.description || '');
      setActive(product.active);
      setHasChanges(false);
      setEditingPrice(false);
      setNewPriceAmount('');
    }
  }, [product]);

  // Track changes
  useEffect(() => {
    if (product) {
      const changed =
        name !== (product.name || '') ||
        description !== (product.description || '') ||
        active !== product.active;
      setHasChanges(changed);
    }
  }, [name, description, active, product]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount / 100);
  };

  const formatCurrencyInput = (text: string): string => {
    const numbers = text.replace(/\D/g, '');
    if (!numbers) return '';
    const cents = parseInt(numbers, 10);
    const reais = cents / 100;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    }).format(reais);
  };

  const parseCurrencyToCents = (currencyString: string): number => {
    const numbers = currencyString.replace(/\D/g, '');
    return parseInt(numbers, 10) || 0;
  };

  const activePrice = product?.prices?.find((p) => p.active) || null;

  const handleSaveProduct = async () => {
    if (!id || !product) return;

    if (!name.trim()) {
      Alert.alert('Erro', 'O nome do produto é obrigatório');
      return;
    }

    const result = await updateProduct(id, {
      name: name.trim(),
      description: description.trim() || null,
      active,
    });

    if (result.success) {
      Alert.alert('Sucesso', 'Produto atualizado com sucesso!');
      await refetch();
    } else {
      Alert.alert('Erro', result.error || 'Não foi possível atualizar o produto');
    }
  };

  const handleCreateNewPrice = async () => {
    if (!id || !product) return;

    if (!newPriceAmount.trim()) {
      Alert.alert('Erro', 'O preço é obrigatório');
      return;
    }

    const priceInCents = parseCurrencyToCents(newPriceAmount);
    if (priceInCents <= 0) {
      Alert.alert('Erro', 'O preço deve ser maior que zero');
      return;
    }

    // Desativar preço atual se existir
    if (activePrice) {
      await updatePrice(activePrice.id, { active: false });
    }

    // Criar novo preço
    const result = await createPrice({
      product_id: id,
      amount: priceInCents,
      currency: 'BRL',
      interval_type: 'month',
      active: true,
    });

    if (result.success) {
      Alert.alert('Sucesso', 'Preço atualizado com sucesso!');
      setEditingPrice(false);
      setNewPriceAmount('');
      await refetch();
    } else {
      Alert.alert('Erro', result.error || 'Não foi possível criar o preço');
    }
  };

  const handleUpdatePrice = async (priceId: string, newAmount: number) => {
    const result = await updatePrice(priceId, { amount: newAmount });
    if (result.success) {
      Alert.alert('Sucesso', 'Preço atualizado com sucesso!');
      await refetch();
    } else {
      Alert.alert('Erro', result.error || 'Não foi possível atualizar o preço');
    }
  };

  if (productLoading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando produto...</Text>
        </View>
      </Screen>
    );
  }

  if (productError || !product) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Editar Produto"
          left={
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#111827" />
            </TouchableOpacity>
          }
        />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
          <Text style={styles.errorText}>
            {productError || 'Produto não encontrado'}
          </Text>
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

  const loading = updatingProduct || creatingPrice || updatingPrice;

  return (
    <Screen style={styles.container}>
      <Header
        title="Editar Produto"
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
        {/* Product Info */}
        <Card padding="medium" style={styles.formCard}>
          <View style={styles.formSection}>
            <Text style={styles.label}>Nome do produto *</Text>
            <Input
              value={name}
              onChangeText={setName}
              placeholder="Ex: Plano Mensal"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.label}>Descrição</Text>
            <Input
              value={description}
              onChangeText={setDescription}
              placeholder="Descrição opcional do produto"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.formSection}>
            <View style={styles.switchContainer}>
              <Text style={styles.label}>Produto ativo</Text>
              <Switch value={active} onValueChange={setActive} />
            </View>
            <Text style={styles.hint}>
              Produtos inativos não aparecerão para novos alunos
            </Text>
          </View>

          {hasChanges && (
            <Button
              title="Salvar alterações"
              onPress={handleSaveProduct}
              disabled={loading}
              fullWidth
              style={styles.saveButton}
            />
          )}
        </Card>

        {/* Current Price */}
        <Card padding="medium" style={styles.priceCard}>
          <View style={styles.priceHeader}>
            <Text style={styles.priceTitle}>Preço mensal</Text>
            {activePrice && (
              <Badge label="Ativo" variant="success" size="small" />
            )}
          </View>

          {activePrice ? (
            <View style={styles.currentPriceContainer}>
              <Text style={styles.currentPriceValue}>
                {formatCurrency(activePrice.amount)}
              </Text>
              <Text style={styles.currentPriceLabel}>por mês</Text>
              <Button
                title="Alterar preço"
                onPress={() => setEditingPrice(true)}
                variant="secondary"
                size="small"
                style={styles.changePriceButton}
              />
            </View>
          ) : (
            <View style={styles.noPriceContainer}>
              <Ionicons name="pricetag-outline" size={32} color="#9CA3AF" />
              <Text style={styles.noPriceText}>
                Nenhum preço cadastrado
              </Text>
              <Button
                title="Adicionar preço"
                onPress={() => setEditingPrice(true)}
                size="small"
                style={styles.addPriceButton}
              />
            </View>
          )}

          {/* Edit Price Form */}
          {editingPrice && (
            <View style={styles.editPriceContainer}>
              <Text style={styles.editPriceLabel}>
                {activePrice ? 'Novo preço mensal' : 'Preço mensal'}
              </Text>
              <Input
                value={newPriceAmount}
                onChangeText={(text) => {
                  const formatted = formatCurrencyInput(text);
                  setNewPriceAmount(formatted);
                }}
                placeholder="R$ 0,00"
                keyboardType="numeric"
                style={styles.priceInput}
              />
              {activePrice && (
                <Text style={styles.priceChangeHint}>
                  O preço atual será desativado e um novo será criado
                </Text>
              )}
              <View style={styles.priceActions}>
                <Button
                  title="Cancelar"
                  onPress={() => {
                    setEditingPrice(false);
                    setNewPriceAmount('');
                  }}
                  variant="secondary"
                  size="small"
                />
                <Button
                  title="Salvar"
                  onPress={handleCreateNewPrice}
                  disabled={loading || !newPriceAmount.trim()}
                  size="small"
                />
              </View>
            </View>
          )}
        </Card>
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
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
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
  formCard: {
    marginBottom: 0,
  },
  formSection: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  saveButton: {
    marginTop: 8,
  },
  priceCard: {
    backgroundColor: '#EEF2FF',
    borderColor: '#C7D2FE',
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  priceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  currentPriceContainer: {
    alignItems: 'center',
    gap: 8,
  },
  currentPriceValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
  },
  currentPriceLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  changePriceButton: {
    marginTop: 8,
  },
  noPriceContainer: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 24,
  },
  noPriceText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  addPriceButton: {
    marginTop: 8,
  },
  editPriceContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#C7D2FE',
  },
  editPriceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  priceInput: {
    marginBottom: 8,
  },
  priceChangeHint: {
    fontSize: 12,
    color: '#F59E0B',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  priceActions: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'flex-end',
  },
});

