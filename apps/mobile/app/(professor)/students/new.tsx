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
import { Screen, Button, Input, LoadingBar, Header } from '@gonjiu/ui';
import { Ionicons } from '@expo/vector-icons';
import { useCreateStudentSimple } from '../../../hooks/useCreateStudentSimple';

export default function ProfessorCreateStudentScreen() {
  const router = useRouter();
  const { form, onSubmit, loading, error } = useCreateStudentSimple();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  const handleFormSubmit = async (data: any) => {
    const success = await onSubmit(data);
    if (success) {
      router.back();
    }
  };

  return (
    <Screen style={styles.container}>
      <Header
        title="Cadastrar Aluno"
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
      />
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
            <Text style={styles.subtitle}>
              Cadastre um novo aluno. O administrador pode vincular um plano
              posteriormente.
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nome completo *</Text>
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
              <Text style={styles.label}>Email *</Text>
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

            {error && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.buttonContainer}>
              <Button
                title="Cadastrar aluno"
                onPress={handleSubmit(handleFormSubmit)}
                loading={loading}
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
