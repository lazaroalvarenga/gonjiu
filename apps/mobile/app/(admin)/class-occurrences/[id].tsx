import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Screen,
  Header,
  LoadingBar,
  Card,
  Text,
  Avatar,
  Button,
  Container,
  tokens,
} from '@gonjiu/ui';
import { useClassOccurrence } from '../../../hooks/useClassOccurrence';
import { useStudents } from '../../../hooks/useStudents';
import {
  formatDate,
  formatTime,
  isToday,
  isTomorrow,
} from '../../../src/utils/formatters';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../../src/utils/apiClient';

export default function ClassOccurrenceDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { occurrence, loading, error, refetch } = useClassOccurrence(
    id || null
  );
  const { students, loading: studentsLoading } = useStudents();
  const [addingCheckIn, setAddingCheckIn] = useState<string | null>(null);
  const [removingCheckIn, setRemovingCheckIn] = useState<string | null>(null);

  const handleAddCheckIn = async (studentId: string) => {
    if (!id) return;

    setAddingCheckIn(studentId);
    try {
      const response = await apiRequest('/check-ins', {
        method: 'POST',
        body: JSON.stringify({
          class_occurrence_id: id,
          profile_id: studentId,
        }),
      });

      if (!response.ok) {
        throw new Error(
          (response.data as any)?.error || 'Erro ao adicionar presença'
        );
      }

      Alert.alert('Sucesso', 'Presença adicionada com sucesso!');
      refetch();
    } catch (err: any) {
      Alert.alert('Erro', err.message || 'Erro ao adicionar presença');
    } finally {
      setAddingCheckIn(null);
    }
  };

  const handleRemoveCheckIn = (checkInId: string, studentName: string) => {
    Alert.alert(
      'Remover presença',
      `Deseja remover a presença de ${studentName}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            setRemovingCheckIn(checkInId);
            try {
              const response = await apiRequest(`/check-ins/${checkInId}`, {
                method: 'DELETE',
              });

              if (!response.ok) {
                throw new Error('Erro ao remover presença');
              }

              Alert.alert('Sucesso', 'Presença removida com sucesso!');
              refetch();
            } catch (err: any) {
              Alert.alert('Erro', err.message || 'Erro ao remover presença');
            } finally {
              setRemovingCheckIn(null);
            }
          },
        },
      ]
    );
  };

  const getDateLabel = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) return 'Hoje';
    if (isTomorrow(date)) return 'Amanhã';
    return formatDate(dateString, { format: 'long' });
  };

  if (loading || studentsLoading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#111827" />
        </View>
      </Screen>
    );
  }

  if (error || !occurrence) {
    return (
      <Screen style={styles.container}>
        <Header onGoBack={() => router.back()}>
          <Text variant="heading">Erro</Text>
        </Header>
        <Container>
          <Card padding="medium">
            <Text>{error || 'Ocorrência não encontrada'}</Text>
            <Button
              title="Tentar novamente"
              onPress={refetch}
              kind="secondary"
              style={{ marginTop: 16 }}
            />
          </Card>
        </Container>
      </Screen>
    );
  }

  const hasCheckedIn = (studentId: string) => {
    return occurrence.check_ins.some((ci) => ci.profile_id === studentId);
  };

  // Get students who haven't checked in yet
  const studentsWithoutCheckIn = students.filter(
    (student) => !hasCheckedIn(student.id)
  );

  const dayOfWeek = new Date(occurrence.occurrence_date).toLocaleDateString(
    'pt-BR',
    { weekday: 'long' }
  );

  return (
    <Screen style={styles.container}>
      <LoadingBar visible={loading} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Header onGoBack={() => router.back()} />
        <Container style={[{ gap: 16 }]}>
          <View>
            <Text variant="heading">{occurrence.classes.name}</Text>
            <Text variant="body" style={{ color: tokens.colors.textSecondary }}>
              {occurrence.classes.description}
            </Text>
          </View>
          {/* Class Info */}
          <View style={{ gap: 4, marginBottom: 16 }}>
            <View style={styles.infoRow}>
              <Ionicons
                name="calendar-outline"
                size={20}
                color={tokens.colors.textSecondary}
              />
              <Text style={styles.infoText}>
                <Text style={{ textTransform: 'capitalize' }}>{dayOfWeek}</Text>
                , {getDateLabel(occurrence.occurrence_date)}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name="time-outline"
                size={20}
                color={tokens.colors.textSecondary}
              />
              <Text style={styles.infoText}>
                {formatTime(occurrence.start_time)} -{' '}
                {formatTime(occurrence.end_time)}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name="people-outline"
                size={20}
                color={tokens.colors.textSecondary}
              />
              <Text style={styles.infoText}>
                {occurrence.check_ins_count}{' '}
                {occurrence.check_ins_count === 1
                  ? 'aluno confirmado'
                  : 'alunos confirmados'}
              </Text>
            </View>
          </View>

          {/* Check-ins List */}
          <Card padding="medium" style={styles.checkInsCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Presenças</Text>
              <TouchableOpacity
                onPress={() =>
                  router.push(`/(admin)/classes/${occurrence.class_id}` as any)
                }
              >
                <Text style={styles.seeClassLink}>Ver aula</Text>
              </TouchableOpacity>
            </View>

            {occurrence.check_ins.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name="people-outline"
                  size={48}
                  color={tokens.colors.textSecondary}
                />
                <Text style={styles.emptyStateText}>
                  Nenhuma presença confirmada ainda
                </Text>
              </View>
            ) : (
              <View style={styles.checkInsList}>
                {occurrence.check_ins.map((checkIn) => (
                  <View key={checkIn.id} style={styles.checkInItem}>
                    <View style={styles.checkInItemLeft}>
                      <Avatar
                        size="small"
                        src={checkIn.profiles.avatar_url || undefined}
                      />
                      <View style={styles.checkInItemInfo}>
                        <Text style={styles.checkInName}>
                          {checkIn.profiles.full_name}
                        </Text>
                        <Text style={styles.checkInTime}>
                          {formatDate(checkIn.checked_in_at, {
                            format: 'short',
                            includeTime: true,
                          })}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.checkInItemRight}>
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color="#10B981"
                      />
                      <TouchableOpacity
                        onPress={() =>
                          handleRemoveCheckIn(
                            checkIn.id,
                            checkIn.profiles.full_name
                          )
                        }
                        disabled={removingCheckIn === checkIn.id}
                        style={styles.removeButton}
                      >
                        {removingCheckIn === checkIn.id ? (
                          <ActivityIndicator size="small" color="#EF4444" />
                        ) : (
                          <Ionicons
                            name="close-circle"
                            size={24}
                            color="#EF4444"
                          />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </Card>

          {/* Add Check-ins Section */}
          {studentsWithoutCheckIn.length > 0 && (
            <Card padding="medium">
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Adicionar presença</Text>
                <Text style={styles.sectionSubtitle}>
                  {studentsWithoutCheckIn.length}{' '}
                  {studentsWithoutCheckIn.length === 1
                    ? 'aluno sem presença'
                    : 'alunos sem presença'}
                </Text>
              </View>

              <View style={styles.studentsList}>
                {studentsWithoutCheckIn.map((student) => (
                  <View key={student.id} style={styles.studentItem}>
                    <View style={styles.studentItemLeft}>
                      <Avatar
                        size="small"
                        src={student.avatar_url || undefined}
                      />
                      <View style={styles.studentItemInfo}>
                        <Text style={styles.studentName}>
                          {student.full_name}
                        </Text>
                        <Text style={styles.studentEmail}>{student.email}</Text>
                      </View>
                    </View>
                    <Button
                      title="Adicionar"
                      onPress={() => handleAddCheckIn(student.id)}
                      disabled={addingCheckIn === student.id}
                      kind="secondary"
                      style={styles.addButton}
                    />
                  </View>
                ))}
              </View>
            </Card>
          )}
        </Container>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EFEFEF',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  infoCard: {},
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontSize: tokens.fontSizes.medium,
    color: tokens.colors.textSecondary,
  },
  checkInsCard: {},
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: tokens.colors.text,
  },
  seeClassLink: {
    fontSize: 14,
    fontWeight: '500',
    color: tokens.colors.link,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateText: {
    fontSize: 14,
    color: tokens.colors.textSecondary,
    marginTop: 12,
  },
  checkInsList: {
    gap: 12,
  },
  checkInItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  checkInItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  removeButton: {
    padding: 4,
  },
  checkInItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  checkInItemInfo: {
    flex: 1,
  },
  checkInName: {
    fontSize: 16,
    fontWeight: '500',
    color: tokens.colors.text,
    marginBottom: 4,
  },
  checkInTime: {
    fontSize: 14,
    color: tokens.colors.textSecondary,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: tokens.colors.textSecondary,
  },
  studentsList: {
    gap: 12,
  },
  studentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  studentItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  studentItemInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '500',
    color: tokens.colors.text,
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
    color: tokens.colors.textSecondary,
  },
  addButton: {
    minWidth: 100,
  },
});
