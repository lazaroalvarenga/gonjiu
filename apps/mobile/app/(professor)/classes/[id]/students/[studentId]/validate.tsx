import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen, Header, Avatar, LoadingBar } from '@gonjiu/ui';
import { useClassOccurrence } from '../../../../../../hooks/useClassOccurrence';
import { useAllCheckIns } from '../../../../../../hooks/useAllCheckIns';
import { useStudents } from '../../../../../../hooks/useStudents';
import { Ionicons } from '@expo/vector-icons';

export default function InstructorAttendanceValidationScreen() {
  const router = useRouter();
  const { id, studentId } = useLocalSearchParams<{
    id: string;
    studentId: string;
  }>();
  const { classOccurrence, loading: classLoading } = useClassOccurrence(
    id || null
  );
  const {
    checkIns,
    loading: checkInsLoading,
    refetch: refetchCheckIns,
  } = useAllCheckIns();
  const { students, loading: studentsLoading } = useStudents('student');
  const [updating, setUpdating] = useState(false);

  const student = students.find((s) => s.id === studentId);
  const checkIn = checkIns.find(
    (ci) => ci.profile_id === studentId && ci.class_occurrence_id === id
  );
  const isPresent = !!checkIn;

  const loading = classLoading || checkInsLoading || studentsLoading;

  // Handle confirm presence
  const handleConfirmPresence = async () => {
    if (!id || !studentId || isPresent) return;

    setUpdating(true);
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
      const response = await fetch(`${API_URL}/check-ins`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          class_occurrence_id: id,
          profile_id: studentId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao confirmar presença');
      }

      await refetchCheckIns();
      router.back();
    } catch (err: any) {
      console.error('Error confirming presence:', err);
      Alert.alert('Erro', err.message || 'Não foi possível confirmar presença');
    } finally {
      setUpdating(false);
    }
  };

  // Handle revert confirmation
  const handleRevertPresence = async () => {
    if (!checkIn || !isPresent) return;

    setUpdating(true);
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
      const response = await fetch(`${API_URL}/check-ins/${checkIn.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro ao reverter presença');
      }

      await refetchCheckIns();
      router.back();
    } catch (err: any) {
      console.error('Error reverting presence:', err);
      Alert.alert('Erro', err.message || 'Não foi possível reverter presença');
    } finally {
      setUpdating(false);
    }
  };

  if (loading || !student) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Validar Presença"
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
        title="Validar Presença"
        showBackButton
        onBackPress={() => router.back()}
      />

      <View style={styles.content}>
        {/* Action Button - Primary, large, centered */}
        <View style={styles.actionSection}>
          {isPresent ? (
            <TouchableOpacity
              style={[styles.actionButton, styles.revertButton]}
              onPress={handleRevertPresence}
              disabled={updating}
              activeOpacity={0.8}
            >
              {updating ? (
                <ActivityIndicator size="small" color="#EF4444" />
              ) : (
                <>
                  <Ionicons name="close-circle" size={32} color="#EF4444" />
                  <Text style={styles.revertButtonText}>Reverter</Text>
                </>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.actionButton, styles.confirmButton]}
              onPress={handleConfirmPresence}
              disabled={updating}
              activeOpacity={0.8}
            >
              {updating ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={32} color="#FFFFFF" />
                  <Text style={styles.confirmButtonText}>Confirmar</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Current Status */}
        <View
          style={[
            styles.statusSection,
            isPresent ? styles.statusPresent : styles.statusAbsent,
          ]}
        >
          {isPresent ? (
            <>
              <Ionicons name="checkmark-circle" size={64} color="#10B981" />
              <Text style={styles.statusText}>Presente</Text>
            </>
          ) : (
            <>
              <Ionicons name="ellipse-outline" size={64} color="#9CA3AF" />
              <Text style={styles.statusText}>Ausente</Text>
            </>
          )}
        </View>

        {/* Student Info */}
        <View style={styles.studentSection}>
          <Avatar
            src={student.avatar_url || undefined}
            name={student.full_name}
            size="xlarge"
          />
          <Text style={styles.studentName}>{student.full_name}</Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 32,
  },
  actionSection: {
    width: '100%',
    maxWidth: 320,
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    borderRadius: 16,
    minHeight: 72,
  },
  statusSection: {
    alignItems: 'center',
    gap: 12,
    padding: 24,
    borderRadius: 16,
    minWidth: 200,
  },
  statusPresent: {
    backgroundColor: '#F0FDF4',
  },
  statusAbsent: {
    backgroundColor: '#FFFFFF',
  },
  statusText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  studentSection: {
    alignItems: 'center',
    gap: 12,
  },
  studentName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  confirmButton: {
    backgroundColor: '#10B981',
  },
  confirmButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  revertButton: {
    backgroundColor: '#FEF2F2',
    borderWidth: 2,
    borderColor: '#EF4444',
  },
  revertButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#EF4444',
  },
});
