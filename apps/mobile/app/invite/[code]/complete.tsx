import React, { useState } from 'react';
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
import { Screen, LoadingBar, Input, PhoneInput } from '@gonjiu/ui';
import { Ionicons } from '@expo/vector-icons';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

// Schema for complete registration (optional fields only)
const completeRegistrationSchema = z.object({
  cpf: z.string().optional(),
  rg: z.string().optional(),
  address_street: z.string().optional(),
  address_city: z.string().optional(),
  address_state: z.string().optional(),
  address_zip: z.string().optional(),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  medical_info: z.string().optional(),
  previous_experience: z.string().optional(),
  goals: z.string().optional(),
  guardian_name: z.string().optional(),
  guardian_email: z.string().email().optional().or(z.literal('')),
  guardian_phone: z.string().optional(),
  guardian_cpf: z.string().optional(),
  guardian_existing_id: z.string().uuid().optional().or(z.literal('')),
});

type CompleteRegistrationData = z.infer<typeof completeRegistrationSchema>;

export default function CompleteRegistrationScreen() {
  const params = useLocalSearchParams<{
    code: string;
    full_name: string;
    email: string;
    phone: string;
    birth_date: string;
    password: string;
  }>();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const form = useForm<CompleteRegistrationData>({
    resolver: zodResolver(completeRegistrationSchema),
    defaultValues: {
      cpf: '',
      rg: '',
      address_street: '',
      address_city: '',
      address_state: '',
      address_zip: '',
      emergency_contact_name: '',
      emergency_contact_phone: '',
      medical_info: '',
      previous_experience: '',
      goals: '',
      guardian_name: '',
      guardian_email: '',
      guardian_phone: '',
      guardian_cpf: '',
      guardian_existing_id: '',
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  const onSubmit = async (data: CompleteRegistrationData) => {
    setLoading(true);
    setError('');

    try {
      // Transform goals string to array if provided
      const goalsArray = data.goals
        ? data.goals
            .split(',')
            .map((g) => g.trim())
            .filter((g) => g.length > 0)
        : undefined;

      const payload = {
        full_name: params.full_name,
        email: params.email,
        phone: params.phone,
        birth_date: params.birth_date,
        password: params.password,
        registration_type: 'full' as const,
        // Optional fields
        cpf: data.cpf || undefined,
        rg: data.rg || undefined,
        address_street: data.address_street || undefined,
        address_city: data.address_city || undefined,
        address_state: data.address_state || undefined,
        address_zip: data.address_zip || undefined,
        emergency_contact_name: data.emergency_contact_name || undefined,
        emergency_contact_phone: data.emergency_contact_phone || undefined,
        medical_info: data.medical_info || undefined,
        previous_experience: data.previous_experience || undefined,
        goals: goalsArray,
        guardian_name: data.guardian_name || undefined,
        guardian_email: data.guardian_email || undefined,
        guardian_phone: data.guardian_phone || undefined,
        guardian_cpf: data.guardian_cpf || undefined,
        guardian_existing_id: data.guardian_existing_id || undefined,
      };

      const response = await fetch(
        `${API_URL}/invites/${params.code}/register`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.error || 'Erro ao realizar cadastro');
        setLoading(false);
        return;
      }

      await response.json();

      // Show success message and wait a bit before redirecting
      setTimeout(() => {
        router.replace({
          pathname: '/login',
          params: {
            email: params.email,
            message:
              'Cadastro realizado com sucesso! Você pode fazer login agora. Seu cadastro será revisado e você receberá uma notificação quando for aprovado.',
          },
        });
      }, 1000);
    } catch (err) {
      console.error('Registration error:', err);
      setError('Erro ao realizar cadastro. Tente novamente.');
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    setLoading(true);
    setError('');

    try {
      // Submit with only required fields (quick registration)
      const payload = {
        full_name: params.full_name,
        email: params.email,
        phone: params.phone,
        birth_date: params.birth_date,
        password: params.password,
        registration_type: 'quick' as const,
      };

      const response = await fetch(
        `${API_URL}/invites/${params.code}/register`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.error || 'Erro ao realizar cadastro');
        setLoading(false);
        return;
      }

      await response.json();

      setTimeout(() => {
        router.replace({
          pathname: '/login',
          params: {
            email: params.email,
            message:
              'Cadastro realizado com sucesso! Você pode fazer login agora. Seu cadastro será revisado e você receberá uma notificação quando for aprovado.',
          },
        });
      }, 1000);
    } catch (err) {
      console.error('Registration error:', err);
      setError('Erro ao realizar cadastro. Tente novamente.');
      setLoading(false);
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
            <View style={styles.headerSection}>
              <Text style={styles.title}>Cadastro Completo (Opcional)</Text>
              <Text style={styles.subtitle}>
                Preencha informações adicionais para um cadastro mais completo.
                Você pode pular esta etapa se preferir.
              </Text>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {/* Informações Adicionais */}
            <View style={styles.sectionDivider}>
              <Text style={styles.sectionTitle}>Informações Adicionais</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>CPF</Text>
              <Controller
                control={control}
                name="cpf"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="000.000.000-00"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="numeric"
                  />
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>RG</Text>
              <Controller
                control={control}
                name="rg"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="00.000.000-0"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                  />
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Endereço</Text>
              <Controller
                control={control}
                name="address_street"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Rua, número"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                  />
                )}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 2 }]}>
                <Text style={styles.label}>Cidade</Text>
                <Controller
                  control={control}
                  name="address_city"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      placeholder="Cidade"
                      value={value || ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                    />
                  )}
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 12 }]}>
                <Text style={styles.label}>UF</Text>
                <Controller
                  control={control}
                  name="address_state"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      placeholder="SP"
                      value={value || ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      maxLength={2}
                      autoCapitalize="characters"
                    />
                  )}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>CEP</Text>
              <Controller
                control={control}
                name="address_zip"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="00000-000"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="numeric"
                  />
                )}
              />
            </View>

            <View style={styles.sectionDivider}>
              <Text style={styles.sectionTitle}>Contato de Emergência</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nome</Text>
              <Controller
                control={control}
                name="emergency_contact_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Nome completo"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                  />
                )}
              />
            </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Telefone</Text>
                  <Controller
                    control={control}
                    name="emergency_contact_phone"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <PhoneInput
                        value={value || ''}
                        onChangeText={onChange}
                        onBlur={onBlur}
                      />
                    )}
                  />
                </View>

            <View style={styles.sectionDivider}>
              <Text style={styles.sectionTitle}>Informações Médicas</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Observações Médicas</Text>
              <Controller
                control={control}
                name="medical_info"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Alergias, limitações, etc."
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    multiline
                    numberOfLines={3}
                  />
                )}
              />
            </View>

            <View style={styles.sectionDivider}>
              <Text style={styles.sectionTitle}>Experiência e Objetivos</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Experiência Anterior</Text>
              <Controller
                control={control}
                name="previous_experience"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Descreva sua experiência com artes marciais"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    multiline
                    numberOfLines={3}
                  />
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Objetivos</Text>
              <Text style={styles.hint}>
                Separe múltiplos objetivos por vírgula
              </Text>
              <Controller
                control={control}
                name="goals"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Ex: Perder peso, Ganhar força, Defesa pessoal"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    multiline
                    numberOfLines={3}
                  />
                )}
              />
            </View>

            <View style={styles.sectionDivider}>
              <Text style={styles.sectionTitle}>
                Responsável (se menor de idade)
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nome do Responsável</Text>
              <Controller
                control={control}
                name="guardian_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Nome completo"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                  />
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email do Responsável</Text>
              <Controller
                control={control}
                name="guardian_email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <Input
                      placeholder="email@exemplo.com"
                      value={value || ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                    {errors.guardian_email && (
                      <Text style={styles.fieldError}>
                        {errors.guardian_email.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Telefone do Responsável</Text>
                  <Controller
                    control={control}
                    name="guardian_phone"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <PhoneInput
                        value={value || ''}
                        onChangeText={onChange}
                        onBlur={onBlur}
                      />
                    )}
                  />
                </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>CPF do Responsável</Text>
              <Controller
                control={control}
                name="guardian_cpf"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="000.000.000-00"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="numeric"
                  />
                )}
              />
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.skipButton}
                onPress={handleSkip}
                disabled={loading}
              >
                <Text style={styles.skipButtonText}>Pular</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmit(onSubmit)}
                disabled={loading}
              >
                <Text style={styles.submitButtonText}>
                  {loading ? 'Cadastrando...' : 'Finalizar'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.disclaimer}>
              <Text style={styles.disclaimerText}>
                Ao se cadastrar, você concorda com nossos termos de uso. Seu
                cadastro será analisado pela administração antes de ser
                aprovado.
              </Text>
            </View>

            {/* Back link */}
            <TouchableOpacity
              style={styles.backLink}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#000000" />
            </TouchableOpacity>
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
  headerSection: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    color: '#000000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#6B7280',
    marginBottom: 32,
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  fieldError: {
    fontSize: 12,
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
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 24,
  },
  skipButton: {
    flex: 1,
    backgroundColor: '#E8E8E8',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButtonText: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    color: '#000000',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#000000',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    color: '#FFFFFF',
  },
  disclaimer: {
    marginBottom: 32,
  },
  disclaimerText: {
    fontSize: 12,
    color: '#5E5E5E',
    lineHeight: 20,
    textAlign: 'center',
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
