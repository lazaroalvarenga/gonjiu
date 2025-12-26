import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Screen,
  Header,
  Card,
  LoadingBar,
  Avatar,
  Button,
} from '@gonjiu/ui';
import { useStudents } from '../../../../hooks/useStudents';
import { useAllCheckIns } from '../../../../hooks/useAllCheckIns';
import { Ionicons } from '@expo/vector-icons';

interface GraduationHistoryItem {
  id: string;
  profile_id: string;
  graduation_level_id: string;
  awarded_at: string;
  notes?: string | null;
  graduation_levels: {
    id: string;
    name: string;
    belt_color: string;
    order_index: number;
  };
}

export default function InstructorStudentProgressScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { students, loading: studentsLoading } = useStudents('student');
  const { checkIns, loading: checkInsLoading } = useAllCheckIns();
  const [graduationHistory, setGraduationHistory] = useState<
    GraduationHistoryItem[]
  >([]);
  const [availableGraduations, setAvailableGraduations] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingGraduations, setLoadingGraduations] = useState(false);
  const [showPromoteModal, setShowPromoteModal] = useState(false);
  const [selectedGraduation, setSelectedGraduation] = useState<string | null>(
    null
  );
  const [notes, setNotes] = useState('');
  const [promoting, setPromoting] = useState(false);

  const student = students.find((s) => s.id === id);

  // Fetch graduation history
  React.useEffect(() => {
    const fetchData = async () => {
      if (!id) return;

      setLoadingHistory(true);
      try {
        const AsyncStorage = (
          await import('@react-native-async-storage/async-storage')
        ).default;
        const sessionData = await AsyncStorage.getItem('@gonjiu:session');
        if (!sessionData) {
          throw new Error('Sessão não encontrada');
        }
        const session = JSON.parse(sessionData);
        const accessToken = session.accessToken;

        const API_URL =
          process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

        // Fetch graduation history
        const historyResponse = await fetch(
          `${API_URL}/graduations/history/${id}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (historyResponse.ok) {
          const history: GraduationHistoryItem[] = await historyResponse.json();
          setGraduationHistory(history);
        }

        // Fetch available graduations
        setLoadingGraduations(true);
        const graduationsResponse = await fetch(
          `${API_URL}/graduations?profileId=${id}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (graduationsResponse.ok) {
          const graduations = await graduationsResponse.json();
          setAvailableGraduations(graduations);
        }
      } catch (err: any) {
        console.error('Error fetching data:', err);
      } finally {
        setLoadingHistory(false);
        setLoadingGraduations(false);
      }
    };

    fetchData();
  }, [id]);

  const loading = studentsLoading || checkInsLoading || loadingHistory;

  // Get current graduation
  const currentGraduation = useMemo(() => {
    if (graduationHistory.length === 0) return null;
    return graduationHistory[0];
  }, [graduationHistory]);

  // Get student check-ins for this student
  const studentCheckIns = useMemo(() => {
    if (!id) return [];
    return checkIns.filter((ci) => ci.profile_id === id);
  }, [checkIns, id]);

  // Build timeline
  const timeline = useMemo(() => {
    const items: Array<
      | { type: 'graduation'; id: string; date: Date; graduation: any }
      | { type: 'checkin'; id: string; date: Date; checkIn: any }
    > = [];

    // Add graduations
    graduationHistory.forEach((grad) => {
      items.push({
        type: 'graduation',
        id: grad.id,
        date: new Date(grad.awarded_at),
        graduation: grad,
      });
    });

    // Add check-ins (limit to last 50 for performance)
    studentCheckIns
      .slice(0, 50)
      .sort(
        (a, b) =>
          new Date(a.checked_in_at).getTime() -
          new Date(b.checked_in_at).getTime()
      )
      .forEach((checkIn) => {
        items.push({
          type: 'checkin',
          id: checkIn.id,
          date: new Date(checkIn.checked_in_at),
          checkIn,
        });
      });

    // Sort by date (newest first)
    return items.sort(
      (a, b) => b.date.getTime() - a.date.getTime()
    );
  }, [graduationHistory, studentCheckIns]);

  // Group timeline by month
  const timelineByMonth = useMemo(() => {
    const groups: Record<string, typeof timeline> = {};
    timeline.forEach((item) => {
      const monthKey = item.date.toLocaleDateString('pt-BR', {
        year: 'numeric',
        month: 'long',
      });
      if (!groups[monthKey]) {
        groups[monthKey] = [];
      }
      groups[monthKey].push(item);
    });
    return groups;
  }, [timeline]);

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const getBeltColor = (color: string): string => {
    const colors: Record<string, string> = {
      white: '#FFFFFF',
      blue: '#3B82F6',
      purple: '#A855F7',
      brown: '#92400E',
      black: '#000000',
      yellow: '#FBBF24',
      orange: '#F97316',
      green: '#10B981',
      gray: '#6B7280',
    };
    return colors[color.toLowerCase()] || '#6B7280';
  };

  const handlePromote = async () => {
    if (!selectedGraduation || !id) return;

    setPromoting(true);
    try {
      const AsyncStorage = (
        await import('@react-native-async-storage/async-storage')
      ).default;
      const sessionData = await AsyncStorage.getItem('@gonjiu:session');
      if (!sessionData) {
        throw new Error('Sessão não encontrada');
      }
      const session = JSON.parse(sessionData);
      const accessToken = session.accessToken;

      const API_URL =
        process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${API_URL}/graduations/promote`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile_id: id,
          graduation_level_id: selectedGraduation,
          notes: notes.trim() || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao validar progressão');
      }

      // Refresh data
      const historyResponse = await fetch(
        `${API_URL}/graduations/history/${id}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (historyResponse.ok) {
        const history: GraduationHistoryItem[] = await historyResponse.json();
        setGraduationHistory(history);
      }

      setShowPromoteModal(false);
      setSelectedGraduation(null);
      setNotes('');
      Alert.alert('Sucesso', 'Progressão validada com sucesso');
    } catch (err: any) {
      console.error('Error promoting student:', err);
      Alert.alert('Erro', err.message || 'Não foi possível validar progressão');
    } finally {
      setPromoting(false);
    }
  };

  if (loading || !student) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Progresso do Aluno"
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

  return (
    <Screen style={styles.container}>
      <Header
        title="Progresso do Aluno"
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Student Info */}
        <Card padding="medium" style={styles.studentCard}>
          <View style={styles.studentInfo}>
            <Avatar
              src={student.avatar_url || undefined}
              name={student.full_name}
              size="large"
            />
            <View style={styles.studentDetails}>
              <Text style={styles.studentName}>{student.full_name}</Text>
              <Text style={styles.studentEmail}>{student.email}</Text>
            </View>
          </View>
        </Card>

        {/* Current Belt */}
        <Card padding="medium" style={styles.currentBeltCard}>
          <Text style={styles.sectionLabel}>Faixa Atual</Text>
          {currentGraduation ? (
            <View style={styles.beltInfo}>
              <View
                style={[
                  styles.beltCircle,
                  {
                    backgroundColor: getBeltColor(
                      currentGraduation.graduation_levels.belt_color
                    ),
                  },
                ]}
              />
              <Text style={styles.beltName}>
                {currentGraduation.graduation_levels.name}
              </Text>
              <Text style={styles.beltDate}>
                Desde {formatDate(new Date(currentGraduation.awarded_at))}
              </Text>
            </View>
          ) : (
            <Text style={styles.noBeltText}>Sem graduação registrada</Text>
          )}
        </Card>

        {/* Last Validated Progression */}
        {currentGraduation && (
          <Card padding="medium" style={styles.lastProgressionCard}>
            <Text style={styles.sectionLabel}>Última Progressão Validada</Text>
            <View style={styles.progressionInfo}>
              <Text style={styles.progressionName}>
                {currentGraduation.graduation_levels.name}
              </Text>
              <Text style={styles.progressionDate}>
                {formatDate(new Date(currentGraduation.awarded_at))}
              </Text>
              {currentGraduation.notes && (
                <Text style={styles.progressionNotes}>
                  {currentGraduation.notes}
                </Text>
              )}
            </View>
          </Card>
        )}

        {/* Validate Progression Button */}
        <Button
          title="Validar Progressão"
          onPress={() => setShowPromoteModal(true)}
          fullWidth
          variant="primary"
          style={styles.validateButton}
        />

        {/* Progress Timeline */}
        <Card padding="medium" style={styles.timelineCard}>
          <Text style={styles.sectionLabel}>Histórico</Text>
          {Object.keys(timelineByMonth).length === 0 ? (
            <Text style={styles.emptyText}>Nenhum histórico disponível</Text>
          ) : (
            <View style={styles.timeline}>
              {Object.entries(timelineByMonth)
                .sort((a, b) => {
                  const dateA = new Date(
                    a[1][0]?.date || new Date()
                  ).getTime();
                  const dateB = new Date(
                    b[1][0]?.date || new Date()
                  ).getTime();
                  return dateB - dateA;
                })
                .map(([month, items]) => (
                  <View key={month} style={styles.monthGroup}>
                    <Text style={styles.monthLabel}>
                      {month.charAt(0).toUpperCase() + month.slice(1)}
                    </Text>
                    {items.map((item) => (
                      <View key={item.id} style={styles.timelineItem}>
                        {item.type === 'graduation' ? (
                          <View style={styles.graduationItem}>
                            <View
                              style={[
                                styles.timelineDot,
                                {
                                  backgroundColor: getBeltColor(
                                    item.graduation.graduation_levels.belt_color
                                  ),
                                },
                              ]}
                            />
                            <View style={styles.timelineContent}>
                              <Text style={styles.timelineTitle}>
                                {item.graduation.graduation_levels.name}
                              </Text>
                              <Text style={styles.timelineDate}>
                                {formatDate(item.date)}
                              </Text>
                              {item.graduation.notes && (
                                <Text style={styles.timelineNotes}>
                                  {item.graduation.notes}
                                </Text>
                              )}
                            </View>
                          </View>
                        ) : (
                          <View style={styles.checkInItem}>
                            <View style={styles.timelineDotSmall} />
                            <Text style={styles.checkInText}>
                              Presença em aula
                            </Text>
                            <Text style={styles.timelineDate}>
                              {formatDate(item.date)}
                            </Text>
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                ))}
            </View>
          )}
        </Card>
      </ScrollView>

      {/* Promote Modal */}
      <Modal
        visible={showPromoteModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPromoteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Validar Progressão</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowPromoteModal(false);
                  setSelectedGraduation(null);
                  setNotes('');
                }}
              >
                <Ionicons name="close" size={24} color="#111827" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalLabel}>Nova Faixa</Text>
              {availableGraduations.map((grad) => (
                <TouchableOpacity
                  key={grad.id}
                  style={[
                    styles.graduationOption,
                    selectedGraduation === grad.id &&
                      styles.graduationOptionSelected,
                  ]}
                  onPress={() => setSelectedGraduation(grad.id)}
                >
                  <View
                    style={[
                      styles.beltCircleSmall,
                      {
                        backgroundColor: getBeltColor(grad.belt_color),
                      },
                    ]}
                  />
                  <Text style={styles.graduationOptionText}>{grad.name}</Text>
                  {selectedGraduation === grad.id && (
                    <Ionicons name="checkmark" size={20} color="#10B981" />
                  )}
                </TouchableOpacity>
              ))}

              <Text style={[styles.modalLabel, { marginTop: 24 }]}>
                Observação (opcional)
              </Text>
              <TextInput
                style={styles.notesInput}
                value={notes}
                onChangeText={setNotes}
                placeholder="Adicione uma observação..."
                multiline
                numberOfLines={3}
                maxLength={200}
              />
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancelar"
                onPress={() => {
                  setShowPromoteModal(false);
                  setSelectedGraduation(null);
                  setNotes('');
                }}
                variant="secondary"
                style={styles.modalButton}
              />
              <Button
                title="Validar"
                onPress={handlePromote}
                variant="primary"
                style={styles.modalButton}
                disabled={!selectedGraduation || promoting}
              />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  studentCard: {
    marginBottom: 16,
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  currentBeltCard: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  beltInfo: {
    alignItems: 'center',
    gap: 8,
  },
  beltCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  beltName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  beltDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  noBeltText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    padding: 16,
  },
  lastProgressionCard: {
    marginBottom: 16,
  },
  progressionInfo: {
    gap: 8,
  },
  progressionName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  progressionDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressionNotes: {
    fontSize: 14,
    color: '#111827',
    marginTop: 8,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  validateButton: {
    marginBottom: 24,
  },
  timelineCard: {
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    padding: 24,
  },
  timeline: {
    gap: 24,
  },
  monthGroup: {
    gap: 12,
  },
  monthLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  timelineItem: {
    marginBottom: 12,
  },
  graduationItem: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  checkInItem: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginLeft: 8,
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    marginTop: 4,
  },
  timelineDotSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9CA3AF',
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  timelineDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  timelineNotes: {
    fontSize: 14,
    color: '#111827',
    marginTop: 8,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  checkInText: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  modalBody: {
    padding: 24,
    maxHeight: 400,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 12,
  },
  graduationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  graduationOptionSelected: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  beltCircleSmall: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  graduationOptionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#111827',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  modalButton: {
    flex: 1,
  },
});

