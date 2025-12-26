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

export default function AdminClassDetailsScreen() {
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
  // Fetch instructors (professors)
  const [instructors, setInstructors] = useState<any[]>([]);
  const [instructorsLoading, setInstructorsLoading] = useState(true);

  useEffect(() => {
    const fetchInstructors = async () => {
      setInstructorsLoading(true);
      try {
        const { apiRequest } = await import('../../../src/utils/apiClient');
        const response = await apiRequest<any[]>('/profiles?role=professor', {
          method: 'GET',
        });
        if (response.ok && response.data) {
          setInstructors(response.data);
        }
      } catch (err) {
        console.error('Error fetching instructors:', err);
      } finally {
        setInstructorsLoading(false);
      }
    };
    fetchInstructors();
  }, []);

  // Form state
  const [name, setName] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [instructorId, setInstructorId] = useState<string | null>(null);
  const [capacity, setCapacity] = useState<string>('');
  const [active, setActive] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize form with class data
  useEffect(() => {
    if (classData) {
      setName(classData.name || '');
      setDayOfWeek(classData.day_of_week);
      setStartTime(classData.start_time.slice(0, 5)); // HH:MM
      setEndTime(classData.end_time.slice(0, 5)); // HH:MM
      setActive(classData.active);
      // TODO: Load instructor_id and capacity when these fields are added to the schema
      setInstructorId(null);
      setCapacity('');
      setHasChanges(false);
    }
  }, [classData]);

  // Track changes
  useEffect(() => {
    if (classData) {
      const changed =
        name !== (classData.name || '') ||
        dayOfWeek !== classData.day_of_week ||
        startTime !== classData.start_time.slice(0, 5) ||
        endTime !== classData.end_time.slice(0, 5) ||
        active !== classData.active;
      setHasChanges(changed);
    }
  }, [name, dayOfWeek, startTime, endTime, active, classData]);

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

  const handleSave = async () => {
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
      day_of_week: dayOfWeek,
      start_time: formattedStartTime,
      end_time: formattedEndTime,
      active,
    });

    if (result.success) {
      Alert.alert('Sucesso', 'Aula atualizada com sucesso!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } else {
      Alert.alert('Erro', result.error || 'Não foi possível atualizar a aula');
    }
  };

  const handleDeactivate = async () => {
    if (!id || !classData) return;

    Alert.alert(
      'Desativar aula',
      active
        ? 'Tem certeza que deseja desativar esta aula? Ela não aparecerá mais para os alunos.'
        : 'Tem certeza que deseja ativar esta aula?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: active ? 'Desativar' : 'Ativar',
          style: active ? 'destructive' : 'default',
          onPress: async () => {
            const result = await updateClass(id, {
              active: !active,
            });

            if (result.success) {
              Alert.alert(
                'Sucesso',
                active
                  ? 'Aula desativada com sucesso!'
                  : 'Aula ativada com sucesso!',
                [
                  {
                    text: 'OK',
                    onPress: () => router.back(),
                  },
                ]
              );
            } else {
              Alert.alert(
                'Erro',
                result.error || 'Não foi possível atualizar a aula'
              );
            }
          },
        },
      ]
    );
  };

  if (classLoading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes da Aula"
          showBackButton
          onBackPress={() => router.back()}
        />
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#111827" />
        </View>
      </Screen>
    );
  }

  if (classError || !classData) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Detalhes da Aula"
          showBackButton
          onBackPress={() => router.back()}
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
        title="Detalhes da Aula"
        showBackButton
        onBackPress={() => router.back()}
      />
      <LoadingBar visible={updatingClass} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Class Name */}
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
        </Card>

        {/* Schedule */}
        <Card padding="medium" style={styles.formCard}>
          <Text style={styles.sectionTitle}>Horário</Text>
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
        </Card>

        {/* Instructor */}
        <Card padding="medium" style={styles.formCard}>
          <View style={styles.formSection}>
            <Text style={styles.label}>Instrutor</Text>
            {instructorsLoading ? (
              <View style={styles.loadingInstructors}>
                <ActivityIndicator size="small" color="#6366F1" />
                <Text style={styles.loadingText}>
                  Carregando instrutores...
                </Text>
              </View>
            ) : instructors.length === 0 ? (
              <View style={styles.emptyInstructors}>
                <Text style={styles.emptyText}>
                  Nenhum instrutor cadastrado
                </Text>
              </View>
            ) : (
              <View style={styles.instructorList}>
                {instructors.map((instructor) => (
                  <TouchableOpacity
                    key={instructor.id}
                    style={[
                      styles.instructorOption,
                      instructorId === instructor.id &&
                        styles.instructorOptionActive,
                    ]}
                    onPress={() =>
                      setInstructorId(
                        instructorId === instructor.id ? null : instructor.id
                      )
                    }
                  >
                    <Ionicons
                      name={
                        instructorId === instructor.id
                          ? 'radio-button-on'
                          : 'radio-button-off'
                      }
                      size={20}
                      color={
                        instructorId === instructor.id ? '#6366F1' : '#9CA3AF'
                      }
                    />
                    <Text
                      style={[
                        styles.instructorName,
                        instructorId === instructor.id &&
                          styles.instructorNameActive,
                      ]}
                    >
                      {instructor.full_name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </Card>

        {/* Enrollment Capacity */}
        <Card padding="medium" style={styles.formCard}>
          <View style={styles.formSection}>
            <Text style={styles.label}>Capacidade de matrícula</Text>
            <Input
              value={capacity}
              onChangeText={setCapacity}
              placeholder="Ex: 20 (opcional)"
              keyboardType="numeric"
            />
            <Text style={styles.helperText}>
              Número máximo de alunos permitidos nesta aula (opcional)
            </Text>
          </View>
        </Card>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <Button
            title="Salvar alterações"
            onPress={handleSave}
            loading={updatingClass}
            disabled={!hasChanges}
            fullWidth
            variant="primary"
            style={styles.saveButton}
          />
          <Button
            title={active ? 'Desativar aula' : 'Ativar aula'}
            onPress={handleDeactivate}
            loading={updatingClass}
            fullWidth
            variant={active ? 'secondary' : 'primary'}
            style={styles.deactivateButton}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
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
  formCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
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
    backgroundColor: '#FFFFFF',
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
    marginTop: 8,
  },
  timeSection: {
    flex: 1,
  },
  loadingInstructors: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
  },
  loadingText: {
    fontSize: 14,
    color: '#6B7280',
  },
  emptyInstructors: {
    padding: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  instructorList: {
    gap: 8,
  },
  instructorOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  instructorOptionActive: {
    borderColor: '#6366F1',
    backgroundColor: '#EEF2FF',
  },
  instructorName: {
    fontSize: 14,
    color: '#111827',
  },
  instructorNameActive: {
    fontWeight: '600',
    color: '#6366F1',
  },
  actionsContainer: {
    gap: 12,
    marginTop: 8,
  },
  saveButton: {
    marginBottom: 0,
  },
  deactivateButton: {
    marginBottom: 0,
  },
});
