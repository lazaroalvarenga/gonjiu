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
import {
  Screen,
  Header,
  Card,
  LoadingBar,
  Avatar,
  Input,
  Button,
} from '@gonjiu/ui';
import { useStudent } from '../../../../hooks/useStudent';
import { useUploadImage, UploadResult } from '../../../../hooks/useUploadImage';
import { useUpdateStudent } from '../../../../hooks/useUpdateStudent';
import { Ionicons } from '@expo/vector-icons';

export default function AdminEditStudentScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    student,
    loading: studentLoading,
    error: studentError,
    refetch,
  } = useStudent(id || null);
  const {
    pickAndUpload,
    deleteImage,
    uploading: uploadingImage,
  } = useUploadImage();
  const { updateStudent, loading: updatingStudent } = useUpdateStudent();

  // Form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize form with student data
  useEffect(() => {
    if (student) {
      setFullName(student.full_name || '');
      setEmail(student.email || '');
      setPhone(student.phone || '');
      // Format birth date from YYYY-MM-DD to DD/MM/YYYY
      if (student.birth_date) {
        const date = new Date(student.birth_date);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        setBirthDate(`${day}/${month}/${year}`);
      } else {
        setBirthDate('');
      }
      setAvatarUrl(student.avatar_url);
      setEmergencyContactName(student.emergency_contact_name || '');
      setEmergencyContactPhone(student.emergency_contact_phone || '');
      setMedicalNotes(student.medical_notes || '');
      setHasChanges(false);
    }
  }, [student]);

  // Track changes
  useEffect(() => {
    if (student) {
      const changed =
        fullName !== (student.full_name || '') ||
        email !== (student.email || '') ||
        phone !== (student.phone || '') ||
        birthDate !== (student.birth_date || '') ||
        avatarUrl !== student.avatar_url ||
        emergencyContactName !== (student.emergency_contact_name || '') ||
        emergencyContactPhone !== (student.emergency_contact_phone || '') ||
        medicalNotes !== (student.medical_notes || '');
      setHasChanges(changed);
    }
  }, [
    fullName,
    email,
    phone,
    birthDate,
    avatarUrl,
    emergencyContactName,
    emergencyContactPhone,
    medicalNotes,
    student,
  ]);

  const handleSave = async () => {
    if (!id || !student) return;

    // Validation
    if (!fullName.trim()) {
      Alert.alert('Erro', 'O nome é obrigatório');
      return;
    }

    if (!email.trim()) {
      Alert.alert('Erro', 'O email é obrigatório');
      return;
    }

    // Format birth date (YYYY-MM-DD)
    let formattedBirthDate: string | null = null;
    if (birthDate.trim()) {
      const dateMatch = birthDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (dateMatch) {
        const [, day, month, year] = dateMatch;
        formattedBirthDate = `${year}-${month}-${day}`;
      } else {
        formattedBirthDate = birthDate.trim();
      }
    }

    // Validate emergency contact fields
    const hasEmergencyName = emergencyContactName.trim() !== '';
    const hasEmergencyPhone = emergencyContactPhone.trim() !== '';

    if (hasEmergencyName && !hasEmergencyPhone) {
      Alert.alert(
        'Erro',
        'Se informar o nome do contato de emergência, o telefone também deve ser informado'
      );
      return;
    }

    if (hasEmergencyPhone && !hasEmergencyName) {
      Alert.alert(
        'Erro',
        'Se informar o telefone do contato de emergência, o nome também deve ser informado'
      );
      return;
    }

    const result = await updateStudent(id, {
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      birth_date: formattedBirthDate || null,
      avatar_url: avatarUrl,
      emergency_contact_name: emergencyContactName.trim() || null,
      emergency_contact_phone: emergencyContactPhone.trim() || null,
      medical_notes: medicalNotes.trim() || null,
    });

    if (result.success) {
      Alert.alert('Sucesso', 'Aluno atualizado com sucesso!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } else {
      Alert.alert('Erro', result.error || 'Não foi possível atualizar o aluno');
    }
  };

  const handlePickAvatar = async () => {
    if (!id) return;

    const result: UploadResult = await pickAndUpload('avatar');
    if (result.success && result.url) {
      setAvatarUrl(result.url);
    } else if (result.error) {
      Alert.alert('Erro', result.error);
    }
  };

  const handleDeleteAvatar = async () => {
    if (!id || !avatarUrl) return;

    Alert.alert(
      'Remover foto',
      'Tem certeza que deseja remover a foto do aluno?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteImage('avatar');
            if (success) {
              setAvatarUrl(null);
            } else {
              Alert.alert('Erro', 'Não foi possível remover a foto');
            }
          },
        },
      ]
    );
  };

  const formatPhone = (text: string) => {
    const digits = text.replace(/\D/g, '');
    if (digits.length <= 10) {
      return digits.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').trim();
    }
    return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  };

  const formatDate = (text: string) => {
    const digits = text.replace(/\D/g, '');
    if (digits.length <= 2) {
      return digits;
    }
    if (digits.length <= 4) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
  };

  if (studentLoading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Editar Aluno"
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

  if (studentError || !student) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Editar Aluno"
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
          <Text style={styles.errorText}>
            {studentError || 'Aluno não encontrado'}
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
        title="Editar Aluno"
        showBackButton
        onBackPress={() => router.back()}
      />
      <LoadingBar visible={updatingStudent || uploadingImage} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Avatar Section */}
        <Card padding="medium" style={styles.avatarCard}>
          <View style={styles.avatarContainer}>
            <Avatar
              src={avatarUrl || undefined}
              name={fullName || student.full_name}
              size="xlarge"
            />
            <View style={styles.avatarActions}>
              <TouchableOpacity
                style={styles.avatarButton}
                onPress={handlePickAvatar}
                disabled={uploadingImage}
              >
                <Ionicons name="camera" size={20} color="#6366F1" />
                <Text style={styles.avatarButtonText}>
                  {uploadingImage ? 'Enviando...' : 'Alterar foto'}
                </Text>
              </TouchableOpacity>
              {avatarUrl && (
                <TouchableOpacity
                  style={[styles.avatarButton, styles.avatarButtonDanger]}
                  onPress={handleDeleteAvatar}
                  disabled={uploadingImage}
                >
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  <Text
                    style={[
                      styles.avatarButtonText,
                      styles.avatarButtonTextDanger,
                    ]}
                  >
                    Remover
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </Card>

        {/* Form Fields */}
        <Card padding="medium" style={styles.formCard}>
          <View style={styles.formSection}>
            <Text style={styles.label}>Nome completo *</Text>
            <Input
              value={fullName}
              onChangeText={setFullName}
              placeholder="Nome completo do aluno"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.label}>Email *</Text>
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="email@exemplo.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.label}>Telefone</Text>
            <Input
              value={phone}
              onChangeText={(text) => setPhone(formatPhone(text))}
              placeholder="(00) 00000-0000"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.label}>Data de nascimento</Text>
            <Input
              value={birthDate}
              onChangeText={(text) => setBirthDate(formatDate(text))}
              placeholder="DD/MM/AAAA"
              keyboardType="numeric"
              maxLength={10}
            />
          </View>
        </Card>

        {/* Emergency Contact Section */}
        <Card padding="medium" style={styles.formCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="medical-outline" size={20} color="#6366F1" />
            <Text style={styles.sectionTitle}>Informações de Emergência</Text>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.label}>Nome/Apelido do Contato</Text>
            <Input
              value={emergencyContactName}
              onChangeText={setEmergencyContactName}
              placeholder="Ex: Maria Silva"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.label}>Telefone do Contato</Text>
            <Input
              value={emergencyContactPhone}
              onChangeText={(text) =>
                setEmergencyContactPhone(formatPhone(text))
              }
              placeholder="(00) 00000-0000"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.label}>Observações Médicas</Text>
            <Input
              value={medicalNotes}
              onChangeText={setMedicalNotes}
              placeholder="Informações médicas relevantes..."
              multiline
              numberOfLines={4}
              style={styles.textArea}
            />
          </View>
        </Card>

        {/* Save Button */}
        <Button
          title="Salvar alterações"
          onPress={handleSave}
          disabled={!hasChanges || updatingStudent}
          fullWidth
          style={styles.saveButton}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
  avatarCard: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    alignItems: 'center',
    gap: 16,
  },
  avatarActions: {
    flexDirection: 'row',
    gap: 12,
  },
  avatarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#EEF2FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  avatarButtonDanger: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
  avatarButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  avatarButtonTextDanger: {
    color: '#EF4444',
  },
  formCard: {
    gap: 20,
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  saveButton: {
    marginTop: 8,
  },
});
