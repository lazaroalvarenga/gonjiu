import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Controller } from 'react-hook-form';
import { Screen, Button, Input, LoadingBar } from '@gonjiu/ui';
import { useCreateProduct } from '../../../hooks/useCreateProduct';

const formatCurrency = (value: string): string => {
  // Remove tudo exceto números
  const numbers = value.replace(/\D/g, '');
  if (!numbers) return '';

  // Converte para centavos e depois para reais
  const cents = parseInt(numbers, 10);
  const reais = cents / 100;

  // Formata como moeda
  return reais.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export default function CreateProductScreen() {
  const router = useRouter();
  const { form, onSubmit, loading, error } = useCreateProduct();
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const priceAmount = watch('priceAmount');
  const priceDisplay = priceAmount ? formatCurrency(priceAmount) : '';

  const handlePriceChange = (text: string) => {
    // Remove tudo exceto números e atualiza o valor
    const numbers = text.replace(/\D/g, '');
    setValue('priceAmount', numbers, { shouldValidate: true });
  };

  const handleFormSubmit = async (data: any) => {
    const success = await onSubmit(data);
    if (success) {
      router.back();
    }
  };

  return (
    <Screen style={styles.container}>
      <LoadingBar visible={loading} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Text style={styles.title}>Criar plano e preço</Text>
            <Text style={styles.subtitle}>
              Crie um plano e defina o valor mensal (ex: Mensalidade R$ 150)
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nome do plano</Text>
              <Controller
                control={control}
                name="productName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Ex: Mensalidade Jiu-Jitsu"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoFocus
                    editable={!loading}
                    error={!!errors.productName}
                  />
                )}
              />
              {errors.productName && (
                <Text style={styles.errorText}>
                  {errors.productName.message}
                </Text>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Descrição (opcional)</Text>
              <Controller
                control={control}
                name="productDescription"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Ex: Plano mensal de jiu-jitsu"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    multiline
                    numberOfLines={3}
                    editable={!loading}
                  />
                )}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Valor mensal (R$)</Text>
              <Controller
                control={control}
                name="priceAmount"
                render={({ field: { onBlur } }) => (
                  <Input
                    placeholder="150,00"
                    value={priceDisplay}
                    onChangeText={handlePriceChange}
                    onBlur={onBlur}
                    keyboardType="numeric"
                    editable={!loading}
                    error={!!errors.priceAmount}
                  />
                )}
              />
              {errors.priceAmount && (
                <Text style={styles.errorText}>
                  {errors.priceAmount.message}
                </Text>
              )}
              <Text style={styles.hint}>
                Digite apenas números (ex: 15000 para R$ 150,00)
              </Text>
            </View>

            {error && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.buttonContainer}>
              <Button
                title="Criar plano"
                onPress={handleSubmit(handleFormSubmit)}
                disabled={loading}
                fullWidth
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
    lineHeight: 24,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    marginTop: 4,
    marginBottom: 4,
  },
  buttonContainer: {
    marginTop: 'auto',
    paddingTop: 24,
  },
});
