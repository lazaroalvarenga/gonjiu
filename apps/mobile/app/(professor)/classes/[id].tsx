import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen, Button, Header, Input, LoadingBar, Card } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useAdminClass } from '../../../hooks/useAdminClass';
import { useUpdateClass } from '../../../hooks/useUpdateClass';
import { Ionicons } from '@expo/vector-icons';

const DAYS_OF_WEEK = [
  { value: 0, label: 'Domingo' },
  { value: 1, label: 'Segunda' },
  { value: 2, label: 'Terça' },
  { value: 3, label: 'Quarta' },
  { value: 4, label: 'Quinta' },
  { value: 5, label: 'Sexta' },
  { value: 6, label: 'Sábado' },
];

export default function ProfessorEditClassScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    classData,
    loading: classLoading,
    error: classError,
    refetch,
  } = useAdminClass(id || null);
  const { updateClass, loading: updatingClass } = useUpdateClass();

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [active, setActive] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize form with class data
  useEffect(() => {
    if (classData) {
      setName(classData.name || '');
      setDescription(classData.description || '');
      setDayOfWeek(classData.day_of_week);
      setStartTime(classData.start_time.slice(0, 5)); // HH:MM
      setEndTime(classData.end_time.slice(0, 5)); // HH:MM
      setActive(classData.active);
      setHasChanges(false);
    }
  }, [classData]);

  // Track changes
  useEffect(() => {
    if (classData) {
      const changed =
        name !== (classData.name || '') ||
        description !== (classData.description || '') ||
        dayOfWeek !== classData.day_of_week ||
        startTime !== classData.start_time.slice(0, 5) ||
        endTime !== classData.end_time.slice(0, 5) ||
        active !== classData.active;
      setHasChanges(changed);
    }
  }, [name, description, dayOfWeek, startTime, endTime, active, classData]);

  const formatTime = (text: string): string => {
    const digits = text.replace(/\D/g, '');
    if (digits.length <= 2) {
      return digits;
    }
    if (digits.length <= 4) {
      return `${digits.slice(0, 2)}:${digits.slice(2)}`;
    }
    return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
  };

  const handleSubmit = async () => {
    if (!id || !classData) return;

    // Validation
    if (!name.trim()) {
      Alert.alert('Erro', 'O nome da aula é obrigatório');
      return;
    }

    if (!startTime || !endTime) {
      Alert.alert('Erro', 'Horário de início e fim são obrigatórios');
      return;
    }

    // Ensure times are in HH:MM:SS format
    const formattedStartTime =
      startTime.length === 5 ? `${startTime}:00` : startTime;
    const formattedEndTime = endTime.length === 5 ? `${endTime}:00` : endTime;

    const result = await updateClass(id, {
      name: name.trim(),
      description: description.trim() || null,
      day_of_week: dayOfWeek,
      start_time: formattedStartTime,
      end_time: formattedEndTime,
      active,
    });

    if (result.success) {
      Alert.alert('Sucesso', 'Aula atualizada com sucesso!');
      await refetch();
    } else {
      Alert.alert('Erro', result.error || 'Não foi possível atualizar a aula');
    }
  };

  if (classLoading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando aula...</Text>
        </View>
      </Screen>
    );
  }

  if (classError || !classData) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Editar Aula"
          left={
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#111827" />
            </TouchableOpacity>
          }
        />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
          <Text style={styles.errorText}>
            {classError || 'Aula não encontrada'}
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

  return (
    <Screen style={styles.container}>
      <Header
        title="Editar Aula"
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
      />
      <LoadingBar visible={updatingClass} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <Card padding="medium" style={styles.formCard}>
          <View style={styles.formSection}>
            <Text style={styles.label}>Nome da aula *</Text>
            <Input
              value={name}
              onChangeText={setName}
              placeholder="Ex: Jiu-Jitsu Iniciante"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.label}>Descrição</Text>
            <Input
              value={description}
              onChangeText={setDescription}
              placeholder="Descrição opcional da aula"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.label}>Dia da semana *</Text>
            <View style={styles.daysContainer}>
              {DAYS_OF_WEEK.map((day) => (
                <TouchableOpacity
                  key={day.value}
                  style={[
                    styles.dayButton,
                    dayOfWeek === day.value && styles.dayButtonActive,
                  ]}
                  onPress={() => setDayOfWeek(day.value)}
                >
                  <Text
                    style={[
                      styles.dayButtonText,
                      dayOfWeek === day.value && styles.dayButtonTextActive,
                    ]}
                  >
                    {day.label.slice(0, 3)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.timeRow}>
            <View style={[styles.formSection, styles.timeSection]}>
              <Text style={styles.label}>Horário início *</Text>
              <Input
                value={startTime}
                onChangeText={(text) => setStartTime(formatTime(text))}
                placeholder="HH:MM"
                keyboardType="numeric"
                maxLength={5}
              />
            </View>

            <View style={[styles.formSection, styles.timeSection]}>
              <Text style={styles.label}>Horário fim *</Text>
              <Input
                value={endTime}
                onChangeText={(text) => setEndTime(formatTime(text))}
                placeholder="HH:MM"
                keyboardType="numeric"
                maxLength={5}
              />
            </View>
          </View>

          <View style={styles.formSection}>
            <View style={styles.switchRow}>
              <Text style={styles.label}>Aula ativa</Text>
              <View style={styles.switchContainer}>
                <Switch
                  value={active}
                  onValueChange={setActive}
                  trackColor={{ false: '#D1D5DB', true: '#6366F1' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
            <Text style={styles.helperText}>
              Aulas inativas não aparecem para os alunos
            </Text>
          </View>
        </Card>

        <Button
          title="Salvar alterações"
          onPress={handleSubmit}
          loading={updatingClass}
          disabled={!hasChanges}
          fullWidth
          style={styles.submitButton}
        />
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
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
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
    gap: 20,
  },
  formSection: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  helperText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  daysContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  dayButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minWidth: 60,
    alignItems: 'center',
  },
  dayButtonActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  dayButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  dayButtonTextActive: {
    color: '#FFFFFF',
  },
  timeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeSection: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchContainer: {
    marginLeft: 16,
  },
  submitButton: {
    marginTop: 8,
  },
});
