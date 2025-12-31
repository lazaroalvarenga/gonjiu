import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  Screen,
  Header,
  LoadingBar,
  Card,
  EmptyState,
  Input,
  Avatar,
  tokens,
  Container,
  Text,
} from '@gonjiu/ui';
import { useAbsentStudents } from '../../../hooks/useReports';
import { RetentionMessageModal } from '../../../components/RetentionMessageModal';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

type FilterDays = 'all' | '14-30' | '30-60' | '60+';

export default function AbsentStudentsRetentionScreen() {
  const router = useRouter();
  const { students, loading, refetch } = useAbsentStudents();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDays, setFilterDays] = useState<FilterDays>('all');
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(
    new Set()
  );
  const [showMessageModal, setShowMessageModal] = useState(false);

  // Filter and search students
  const filteredStudents = useMemo(() => {
    let filtered = [...students];

    // Filter by days
    if (filterDays !== 'all') {
      filtered = filtered.filter((student) => {
        const days = student.daysSinceLastCheckIn;
        if (days === null) return false;

        switch (filterDays) {
          case '14-30':
            return days >= 14 && days <= 30;
          case '30-60':
            return days > 30 && days <= 60;
          case '60+':
            return days > 60;
          default:
            return true;
        }
      });
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (student) =>
          student.full_name?.toLowerCase().includes(query) ||
          student.email?.toLowerCase().includes(query)
      );
    }

    // Sort by days absent (most absent first)
    filtered.sort((a, b) => {
      const daysA = a.daysSinceLastCheckIn ?? Infinity;
      const daysB = b.daysSinceLastCheckIn ?? Infinity;
      return daysB - daysA;
    });

    return filtered;
  }, [students, filterDays, searchQuery]);

  const toggleStudentSelection = (studentId: string) => {
    const newSelection = new Set(selectedStudentIds);
    if (newSelection.has(studentId)) {
      newSelection.delete(studentId);
    } else {
      newSelection.add(studentId);
    }
    setSelectedStudentIds(newSelection);
  };

  const selectAll = () => {
    if (selectedStudentIds.size === filteredStudents.length) {
      setSelectedStudentIds(new Set());
    } else {
      setSelectedStudentIds(new Set(filteredStudents.map((s) => s.id)));
    }
  };

  const handleSendMessage = () => {
    if (selectedStudentIds.size === 0) {
      return;
    }
    setShowMessageModal(true);
  };

  const handleMessageSent = () => {
    setSelectedStudentIds(new Set());
    refetch();
  };

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header />
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={tokens.colors.text} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Header onGoBack={() => router.back()} />
        <Container>
          <Text variant="heading">Alunos Ausentes</Text>
          {/* Summary */}
          {students.length > 0 && (
            <Card padding="medium" style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{students.length}</Text>
                  <Text style={styles.summaryLabel}>Total ausentes</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>
                    {Math.round(
                      students.reduce(
                        (sum, s) => sum + (s.daysSinceLastCheckIn ?? 0),
                        0
                      ) / students.length
                    )}
                  </Text>
                  <Text style={styles.summaryLabel}>Dias médios</Text>
                </View>
              </View>
            </Card>
          )}

          {/* Filters and Search */}
          {students.length > 0 && (
            <View style={styles.filtersSection}>
              {/* Day Filters */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterChips}
              >
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterDays === 'all' && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterDays('all')}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filterDays === 'all' && styles.filterChipTextActive,
                    ]}
                  >
                    Todos ({students.length})
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterDays === '14-30' && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterDays('14-30')}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filterDays === '14-30' && styles.filterChipTextActive,
                    ]}
                  >
                    14-30 dias
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterDays === '30-60' && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterDays('30-60')}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filterDays === '30-60' && styles.filterChipTextActive,
                    ]}
                  >
                    30-60 dias
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterDays === '60+' && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterDays('60+')}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filterDays === '60+' && styles.filterChipTextActive,
                    ]}
                  >
                    60+ dias
                  </Text>
                </TouchableOpacity>
              </ScrollView>

              {/* Search Input */}
              <View style={styles.searchContainer}>
                <Ionicons
                  name="search-outline"
                  size={20}
                  color={tokens.colors.textSecondary}
                  style={styles.searchIcon}
                />
                <Input
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Buscar por nome ou email..."
                  style={styles.searchInput}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setSearchQuery('')}
                    style={styles.searchClear}
                  >
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color={tokens.colors.textSecondary}
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Selection Actions */}
          {filteredStudents.length > 0 && (
            <View style={styles.selectionActions}>
              <TouchableOpacity
                style={styles.selectAllButton}
                onPress={selectAll}
              >
                <Ionicons
                  name={
                    selectedStudentIds.size === filteredStudents.length
                      ? 'checkbox'
                      : 'square-outline'
                  }
                  size={20}
                  color={tokens.colors.primary}
                />
                <Text style={styles.selectAllText}>
                  {selectedStudentIds.size === filteredStudents.length
                    ? 'Desmarcar todos'
                    : 'Selecionar todos'}
                </Text>
              </TouchableOpacity>
              {selectedStudentIds.size > 0 && (
                <TouchableOpacity
                  style={styles.sendButton}
                  onPress={handleSendMessage}
                >
                  <Ionicons name="mail-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.sendButtonText}>
                    Enviar ({selectedStudentIds.size})
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Students List */}
          {filteredStudents.length === 0 ? (
            <EmptyState
              icon={
                <Ionicons name="people-outline" size={48} color="#9CA3AF" />
              }
              title={
                searchQuery
                  ? 'Nenhum aluno encontrado'
                  : filterDays !== 'all'
                    ? 'Nenhum aluno neste período'
                    : 'Nenhum aluno ausente'
              }
              description={
                searchQuery
                  ? 'Tente buscar por outro nome ou email'
                  : 'Alunos que estão há mais de 14 dias sem participar de aulas aparecerão aqui.'
              }
            />
          ) : (
            <View style={styles.studentsList}>
              {filteredStudents.map((student) => {
                const isSelected = selectedStudentIds.has(student.id);
                const days = student.daysSinceLastCheckIn;

                return (
                  <Card
                    key={student.id}
                    padding="medium"
                    style={StyleSheet.flatten([
                      styles.studentCard,
                      isSelected && styles.studentCardSelected,
                    ])}
                  >
                    <TouchableOpacity
                      style={styles.studentCardContent}
                      onPress={() => toggleStudentSelection(student.id)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.studentInfo}>
                        <View style={styles.studentHeader}>
                          <Avatar size="small" src={student.avatar_url} />
                          <View style={styles.studentDetails}>
                            <Text style={styles.studentName}>
                              {student.full_name}
                            </Text>
                            <Text style={styles.studentEmail}>
                              {student.email}
                            </Text>
                          </View>
                          <Ionicons
                            name={isSelected ? 'checkbox' : 'square-outline'}
                            size={24}
                            color={
                              isSelected
                                ? tokens.colors.primary
                                : tokens.colors.textSecondary
                            }
                          />
                        </View>
                        <View style={styles.studentMeta}>
                          <View style={styles.daysBadge}>
                            <Ionicons
                              name="time-outline"
                              size={16}
                              color={tokens.colors.warning}
                            />
                            <Text style={styles.daysText}>
                              {days !== null
                                ? `${days} ${days === 1 ? 'dia' : 'dias'} ausente${days === 1 ? '' : 's'}`
                                : 'Nunca participou'}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  </Card>
                );
              })}
            </View>
          )}
        </Container>
      </ScrollView>

      {/* Message Modal */}
      <RetentionMessageModal
        visible={showMessageModal}
        onClose={() => setShowMessageModal(false)}
        students={students}
        selectedStudentIds={Array.from(selectedStudentIds)}
        onSuccess={handleMessageSent}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 48,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  summaryCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 24,
  },
  summaryItem: {
    flex: 1,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: '700',
    color: tokens.colors.text,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: tokens.colors.textSecondary,
  },
  filtersSection: {
    marginBottom: 16,
    gap: 12,
  },
  filterChips: {
    gap: 8,
    paddingRight: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: tokens.colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: tokens.colors.borderOpaque,
  },
  filterChipActive: {
    backgroundColor: tokens.colors.backgroundPrimary,
    borderColor: tokens.colors.backgroundPrimary,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: tokens.colors.text,
  },
  filterChipTextActive: {
    color: tokens.colors.contentInversePrimary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.colors.backgroundSecondary,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: tokens.colors.borderOpaque,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: 'transparent',
    paddingVertical: 0,
  },
  searchClear: {
    marginLeft: 8,
    padding: 4,
  },
  selectionActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  selectAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: tokens.colors.primary,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: tokens.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  sendButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  studentsList: {
    gap: 12,
  },
  studentCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: tokens.colors.borderOpaque,
  },
  studentCardSelected: {
    borderColor: tokens.colors.primary,
    backgroundColor: tokens.colors.primaryLight + '20',
  },
  studentCardContent: {
    width: '100%',
  },
  studentInfo: {
    width: '100%',
  },
  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: tokens.colors.text,
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 12,
    color: tokens.colors.textSecondary,
  },
  studentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  daysBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: tokens.colors.warningLight,
    borderRadius: 16,
  },
  daysText: {
    fontSize: 12,
    fontWeight: '500',
    color: tokens.colors.warning,
  },
});
