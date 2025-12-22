import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, Header, Input, LoadingBar, Card } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useCreateClass } from '../../../hooks/useCreateClass';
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

export default function CreateClassScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { createClass, loading } = useCreateClass();

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [active, setActive] = useState(true);

  const formatTime = (text: string): string => {
    // Remove all non-digits
    const digits = text.replace(/\D/g, '');
    // Format as HH:MM:SS
    if (digits.length <= 2) {
      return digits;
    }
    if (digits.length <= 4) {
      return `${digits.slice(0, 2)}:${digits.slice(2)}:00`;
    }
    return `${digits.slice(0, 2)}:${digits.slice(2, 4)}:00`;
  };

  const handleSubmit = async () => {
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

    const result = await createClass({
      name: name.trim(),
      description: description.trim() || undefined,
      day_of_week: dayOfWeek,
      start_time: formattedStartTime,
      end_time: formattedEndTime,
      active,
    });

    if (result.success) {
      Alert.alert('Sucesso', 'Aula criada com sucesso!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } else {
      Alert.alert('Erro', result.error || 'Não foi possível criar a aula');
    }
  };

  return (
    <Screen style={styles.container}>
      <Header
        title="Nova Aula"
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
          title="Criar aula"
          onPress={handleSubmit}
          disabled={loading}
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
