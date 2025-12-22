import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Controller } from 'react-hook-form';
import { Screen, Button, Input, LoadingBar } from '@gonjiu/ui';
import { Ionicons } from '@expo/vector-icons';
import { useCreateStudent } from '../../../hooks/useCreateStudent';

export default function CreateStudentScreen() {
  const router = useRouter();
  const { form, onSubmit, loading, loadingPrices, error, prices } =
    useCreateStudent();
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const selectedPriceId = watch('price_id');

  const formatCurrency = (cents: number): string => {
    const reais = cents / 100;
    return reais.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const handleFormSubmit = async (data: any) => {
    const success = await onSubmit(data);
    if (success) {
      router.back();
    }
  };

  if (loadingPrices) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <Text>Carregando planos...</Text>
        </View>
      </Screen>
    );
  }

  if (prices.length === 0) {
    return (
      <Screen style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Nenhum plano disponível</Text>
          <Text style={styles.emptyText}>
            Você precisa criar um plano antes de cadastrar um aluno.
          </Text>
          <Button
            title="Voltar"
            onPress={() => router.back()}
            variant="secondary"
            style={styles.backButton}
          />
        </View>
      </Screen>
    );
  }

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
            <Text style={styles.title}>Cadastrar aluno</Text>
            <Text style={styles.subtitle}>
              Cadastre seu primeiro aluno e vincule a um plano para iniciar
              cobrança automática
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nome completo</Text>
              <Controller
                control={control}
                name="full_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Ex: João Silva"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoFocus
                    editable={!loading}
                    error={!!errors.full_name}
                  />
                )}
              />
              {errors.full_name && (
                <Text style={styles.errorText}>{errors.full_name.message}</Text>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="aluno@email.com"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!loading}
                    error={!!errors.email}
                  />
                )}
              />
              {errors.email && (
                <Text style={styles.errorText}>{errors.email.message}</Text>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Telefone (opcional)</Text>
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="(11) 99999-9999"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="phone-pad"
                    editable={!loading}
                  />
                )}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Data de nascimento (opcional)</Text>
              <Controller
                control={control}
                name="birth_date"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="YYYY-MM-DD"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    editable={!loading}
                    error={!!errors.birth_date}
                  />
                )}
              />
              {errors.birth_date && (
                <Text style={styles.errorText}>
                  {errors.birth_date.message}
                </Text>
              )}
              <Text style={styles.hint}>
                Formato: YYYY-MM-DD (ex: 2010-01-15)
              </Text>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Plano</Text>
              <View style={styles.priceList}>
                {prices.map((price) => (
                  <TouchableOpacity
                    key={price.id}
                    style={[
                      styles.priceCard,
                      selectedPriceId === price.id && styles.priceCardSelected,
                    ]}
                    onPress={() => setValue('price_id', price.id)}
                    disabled={loading}
                  >
                    <View style={styles.priceCardContent}>
                      <View style={styles.priceCardHeader}>
                        <Text style={styles.priceCardName}>
                          {price.product.name}
                        </Text>
                        <Text style={styles.priceCardAmount}>
                          {formatCurrency(price.amount)}/mês
                        </Text>
                      </View>
                      {price.product.description && (
                        <Text style={styles.priceCardDescription}>
                          {price.product.description}
                        </Text>
                      )}
                    </View>
                    {selectedPriceId === price.id && (
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color="#6366F1"
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
              {errors.price_id && (
                <Text style={styles.errorText}>{errors.price_id.message}</Text>
              )}
            </View>

            {error && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.buttonContainer}>
              <Button
                title="Cadastrar aluno"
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    marginTop: 16,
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
  priceList: {
    gap: 12,
  },
  priceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  priceCardSelected: {
    borderColor: '#6366F1',
    backgroundColor: '#EEF2FF',
  },
  priceCardContent: {
    flex: 1,
  },
  priceCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  priceCardName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  priceCardAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
  },
  priceCardDescription: {
    fontSize: 14,
    color: '#6B7280',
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
