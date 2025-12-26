import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, Header, Input, LoadingBar, Card } from '@gonjiu/ui';
import { Switch } from 'react-native';
import { useAuth } from '../../../hooks/useAuth';
import { useCreateProduct } from '../../../hooks/useCreateProduct';
import { useCreatePrice } from '../../../hooks/useCreatePrice';
import { Ionicons } from '@expo/vector-icons';

export default function CreateProductScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { createProduct, loading: creatingProduct } = useCreateProduct();
  const { createPrice, loading: creatingPrice } = useCreatePrice();
  const loading = creatingProduct || creatingPrice;

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);
  const [priceAmount, setPriceAmount] = useState('');

  const formatCurrencyInput = (text: string): string => {
    // Remove tudo exceto números
    const numbers = text.replace(/\D/g, '');
    if (!numbers) return '';

    // Converte para centavos e depois para reais
    const cents = parseInt(numbers, 10);
    const reais = cents / 100;

    // Formata como moeda
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    }).format(reais);
  };

  const parseCurrencyToCents = (currencyString: string): number => {
    // Remove símbolos e converte para centavos
    const numbers = currencyString.replace(/\D/g, '');
    return parseInt(numbers, 10) || 0;
  };

  const handleSubmit = async () => {
    // Validation
    if (!name.trim()) {
      Alert.alert('Erro', 'O nome do produto é obrigatório');
      return;
    }

    if (!priceAmount.trim()) {
      Alert.alert('Erro', 'O preço é obrigatório');
      return;
    }

    const priceInCents = parseCurrencyToCents(priceAmount);
    if (priceInCents <= 0) {
      Alert.alert('Erro', 'O preço deve ser maior que zero');
      return;
    }

    // Create product first
    const productResult = await createProduct({
      name: name.trim(),
      description: description.trim() || undefined,
      active,
    });

    if (!productResult.success || !productResult.productId) {
      Alert.alert(
        'Erro',
        productResult.error || 'Não foi possível criar o produto'
      );
      return;
    }

    // Then create price
    const priceResult = await createPrice({
      product_id: productResult.productId,
      amount: priceInCents,
      currency: 'BRL',
      interval_type: 'month',
      active: true,
    });

    if (!priceResult.success) {
      Alert.alert(
        'Atenção',
        'Produto criado, mas não foi possível criar o preço. Você pode adicionar o preço depois.',
        [
          {
            text: 'OK',
            onPress: () =>
              router.push(
                `/(admin)/products/${productResult.productId}` as any
              ),
          },
        ]
      );
      return;
    }

    Alert.alert('Sucesso', 'Produto e preço criados com sucesso!', [
      {
        text: 'OK',
        onPress: () =>
          router.push(`/(admin)/products/${productResult.productId}` as any),
      },
    ]);
  };

  return (
    <Screen style={styles.container}>
      <Header
        title="Novo Produto"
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
            <Text style={styles.label}>Preço mensal *</Text>
            <Input
              value={priceAmount}
              onChangeText={(text) => {
                const formatted = formatCurrencyInput(text);
                setPriceAmount(formatted);
              }}
              placeholder="R$ 0,00"
              keyboardType="numeric"
            />
            <Text style={styles.hint}>Valor que será cobrado mensalmente</Text>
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
        </Card>

        <View style={styles.actionsContainer}>
          <Button
            title="Criar produto"
            onPress={handleSubmit}
            loading={loading}
            disabled={!name.trim() || !priceAmount.trim()}
            fullWidth
          />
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  formCard: {
    marginBottom: 24,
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
  actionsContainer: {
    gap: 12,
  },
});
