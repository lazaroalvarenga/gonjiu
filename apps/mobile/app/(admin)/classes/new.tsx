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
import { useCreateClass } from '../../../hooks/useCreateClass';

const DAYS_OF_WEEK = [
  { value: 0, label: 'Domingo' },
  { value: 1, label: 'Segunda-feira' },
  { value: 2, label: 'Terça-feira' },
  { value: 3, label: 'Quarta-feira' },
  { value: 4, label: 'Quinta-feira' },
  { value: 5, label: 'Sexta-feira' },
  { value: 6, label: 'Sábado' },
];

const formatTime = (time: string): string => {
  // Remove tudo exceto números
  const numbers = time.replace(/\D/g, '');
  if (!numbers) return '';

  // Limita a 4 dígitos (HHMM)
  const limited = numbers.slice(0, 4);

  // Formata como HH:MM
  if (limited.length <= 2) {
    return limited;
  }
  return `${limited.slice(0, 2)}:${limited.slice(2)}`;
};

export default function CreateClassScreen() {
  const router = useRouter();
  const { form, onSubmit, loading, error } = useCreateClass();
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const dayOfWeek = watch('day_of_week');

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
            <Text style={styles.title}>Criar aula</Text>
            <Text style={styles.subtitle}>
              Defina horários semanais das aulas (ex: Segunda 19h, Quarta 19h)
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nome da aula</Text>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Ex: Jiu-Jitsu Iniciantes"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoFocus
                    editable={!loading}
                    error={!!errors.name}
                  />
                )}
              />
              {errors.name && (
                <Text style={styles.errorText}>{errors.name.message}</Text>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Descrição (opcional)</Text>
              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Ex: Aula para iniciantes"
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
              <Text style={styles.label}>Dia da semana</Text>
              <View style={styles.dayList}>
                {DAYS_OF_WEEK.map((day) => (
                  <TouchableOpacity
                    key={day.value}
                    style={[
                      styles.dayCard,
                      dayOfWeek === day.value && styles.dayCardSelected,
                    ]}
                    onPress={() => setValue('day_of_week', day.value)}
                    disabled={loading}
                  >
                    <Text
                      style={[
                        styles.dayCardText,
                        dayOfWeek === day.value && styles.dayCardTextSelected,
                      ]}
                    >
                      {day.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Horário de início</Text>
              <Controller
                control={control}
                name="start_time"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="19:00"
                    value={value}
                    onChangeText={(text) => onChange(formatTime(text))}
                    onBlur={onBlur}
                    keyboardType="numeric"
                    editable={!loading}
                    maxLength={5}
                    error={!!errors.start_time}
                  />
                )}
              />
              {errors.start_time && (
                <Text style={styles.errorText}>
                  {errors.start_time.message}
                </Text>
              )}
              <Text style={styles.hint}>Formato: HH:MM (ex: 19:00)</Text>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Horário de término</Text>
              <Controller
                control={control}
                name="end_time"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="20:30"
                    value={value}
                    onChangeText={(text) => onChange(formatTime(text))}
                    onBlur={onBlur}
                    keyboardType="numeric"
                    editable={!loading}
                    maxLength={5}
                    error={!!errors.end_time}
                  />
                )}
              />
              {errors.end_time && (
                <Text style={styles.errorText}>{errors.end_time.message}</Text>
              )}
              <Text style={styles.hint}>Formato: HH:MM (ex: 20:30)</Text>
            </View>

            {error && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.buttonContainer}>
              <Button
                title="Criar aula"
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
  dayList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  dayCardSelected: {
    backgroundColor: '#EEF2FF',
    borderColor: '#6366F1',
  },
  dayCardText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  dayCardTextSelected: {
    color: '#6366F1',
    fontWeight: '600',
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
