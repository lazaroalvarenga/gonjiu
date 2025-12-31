import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Screen,
  LoadingBar,
  Input,
  PhoneInput,
  DateInput,
  Button,
  tokens,
} from '@gonjiu/ui';
import { Ionicons } from '@expo/vector-icons';
import { RegisterViaInviteSchema } from '@gonjiu/types';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

// Extended schema for the form (with confirmPassword and goals as string)
const registrationFormSchema = RegisterViaInviteSchema.omit({ goals: true })
  .extend({
    confirmPassword: z.string().min(8, 'Confirme sua senha'),
    birth_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato inválido (YYYY-MM-DD)'),
    goals: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  });

type RegistrationFormData = z.infer<typeof registrationFormSchema>;

export default function InviteRegistrationScreen() {
  const params = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const code = params.code || '';
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const [inviteValid, setInviteValid] = useState(false);
  const [error, setError] = useState('');
  const [companyName, setCompanyName] = useState('');

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationFormSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone: '',
      birth_date: '',
      password: '',
      confirmPassword: '',
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  useEffect(() => {
    validateInvite();
  }, [code]);

  const validateInvite = async () => {
    if (!code) {
      setError('Código de convite inválido');
      setValidating(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/invites/${code}`, {
        method: 'GET',
      });

      if (!response.ok) {
        setError('Convite inválido ou expirado');
        setValidating(false);
        return;
      }

      const data = await response.json();
      setInviteValid(data.valid);
      setCompanyName(data.company_name || 'Academia');
      setValidating(false);
    } catch (err) {
      console.error('Validate invite error:', err);
      setError('Erro ao validar convite. Tente novamente.');
      setValidating(false);
    }
  };

  const onSubmit = async (data: RegistrationFormData) => {
    setLoading(true);
    setError('');

    try {
      // Validate form first
      const isValid = await form.trigger();
      if (!isValid) {
        setLoading(false);
        return;
      }

      // Navigate to complete registration screen with data
      // Ensure phone and birth_date are properly formatted (unmasked for phone, formatted for date)
      router.push({
        pathname: `/invite/${code}/complete` as any,
        params: {
          full_name: data.full_name,
          email: data.email,
          phone: data.phone, // Already unmasked by PhoneInput
          birth_date: data.birth_date, // Already formatted as YYYY-MM-DD
          password: data.password,
        },
      });
      setLoading(false);
    } catch (err) {
      console.error('Validation error:', err);
      setError('Por favor, preencha todos os campos obrigatórios.');
      setLoading(false);
    }
  };

  if (validating) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Validando convite...</Text>
        </View>
      </Screen>
    );
  }

  if (!inviteValid) {
    return (
      <Screen style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.content}>
              <Ionicons name="close-circle" size={64} color="#EF4444" />
              <Text style={styles.errorTitle}>Convite Inválido</Text>
              <Text style={styles.errorMessage}>
                {error ||
                  'Este convite não é válido ou expirou. Entre em contato com a academia para obter um novo convite.'}
              </Text>
              <TouchableOpacity
                style={styles.button}
                onPress={() => router.replace('/login')}
              >
                <Text style={styles.buttonText}>Ir para Login</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
            <View style={styles.headerSection}>
              <Text style={styles.title}>Faça seu cadastro na</Text>
              <Text style={styles.title}>{companyName}!</Text>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {/* Required Fields */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nome Completo *</Text>
              <Controller
                control={control}
                name="full_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <Input
                      placeholder="Ex: João Silva"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                    />
                    {errors.full_name && (
                      <Text style={styles.fieldError}>
                        {errors.full_name.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email *</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <Input
                      placeholder="joao@email.com"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                    {errors.email && (
                      <Text style={styles.fieldError}>
                        {errors.email.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Telefone *</Text>
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <PhoneInput
                      value={value || ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={!!errors.phone}
                    />
                    {errors.phone && (
                      <Text style={styles.fieldError}>
                        {errors.phone.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Data de Nascimento *</Text>
              <Controller
                control={control}
                name="birth_date"
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <DateInput
                      value={value || ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={!!errors.birth_date}
                    />
                    {errors.birth_date && (
                      <Text style={styles.fieldError}>
                        {errors.birth_date.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Senha *</Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <Input
                      placeholder="Mínimo 8 caracteres"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                    />
                    {errors.password && (
                      <Text style={styles.fieldError}>
                        {errors.password.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirmar Senha *</Text>
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <Input
                      placeholder="Digite a senha novamente"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                    />
                    {errors.confirmPassword && (
                      <Text style={styles.fieldError}>
                        {errors.confirmPassword.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>

            <View style={styles.actions}>
              <Button
                title="Continuar"
                onPress={handleSubmit(onSubmit)}
                loading={loading}
                disabled={loading || !form.formState.isValid}
                fullWidth
              />
            </View>

            <View style={styles.disclaimer}>
              <Text style={styles.disclaimerText}>
                Ao se cadastrar, você concorda com nossos termos de uso. Seu
                cadastro será analisado pela administração antes de ser
                aprovado.
              </Text>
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
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  content: {
    width: '100%',
    maxWidth: 328,
    alignSelf: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 12,
  },
  headerSection: {
    marginBottom: 24,
  },
  title: {
    fontSize: tokens.fontSizes.large,
    color: tokens.colors.text,
    // marginBottom: 8,
  },
  subtitle: {
    fontSize: tokens.fontSizes.body,
    lineHeight: 24,
    color: tokens.colors.textSecondary,
    marginBottom: 32,
  },
  actions: {
    marginBottom: 16,
  },
  errorText: {
    fontSize: tokens.fontSizes.body,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: tokens.fontSizes.large,
    color: '#000000',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: tokens.fontSizes.body,
    color: '#5E5E5E',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
  },
  label: {
    fontSize: tokens.fontSizes.small,
    // fontWeight: '500',
    color: tokens.colors.textSecondary,
    marginBottom: 6,
  },
  hint: {
    fontSize: tokens.fontSizes.small,
    color: tokens.colors.textSecondary,
    marginBottom: 4,
  },
  fieldError: {
    fontSize: tokens.fontSizes.small,
    color: '#EF4444',
    marginTop: 4,
  },
  sectionDivider: {
    marginTop: 24,
    marginBottom: 16,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  disclaimer: {
    marginBottom: 32,
  },
  disclaimerText: {
    fontSize: tokens.fontSizes.small,
    color: tokens.colors.textSecondary,
    lineHeight: 20,
    // textAlign: 'center',
  },
  button: {
    backgroundColor: '#E8E8E8',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: tokens.fontSizes.body,
    fontWeight: '500',
    lineHeight: 20,
    color: tokens.colors.text,
  },
  backLink: {
    backgroundColor: '#E8E8E8',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 46,
    marginTop: 32,
    width: 46,
    height: 46,
    alignSelf: 'center',
  },
});
