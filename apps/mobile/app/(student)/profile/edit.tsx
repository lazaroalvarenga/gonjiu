import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, Avatar, Header, Input } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useUploadImage } from '../../../hooks/useUploadImage';
import { useUpdateProfile } from '../../../hooks/useUpdateProfile';
import { Ionicons } from '@expo/vector-icons';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, avatarUrl, signOut, refreshUser } = useAuth();
  const {
    pickAndUpload,
    deleteImage,
    uploading: uploadingImage,
  } = useUploadImage();
  const { updateProfile, loading: updatingProfile } = useUpdateProfile();

  // Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setPhone(user.phone || '');
      setBirthDate(user.birth_date || '');
      setEmergencyContactName(user.emergency_contact_name || '');
      setEmergencyContactPhone(user.emergency_contact_phone || '');
      setMedicalNotes(user.medical_notes || '');
    }
  }, [user]);

  const handleSave = async () => {
    // Validation
    if (!fullName.trim()) {
      Alert.alert('Erro', 'O nome é obrigatório');
      return;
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

    // Format birth date (YYYY-MM-DD)
    let formattedBirthDate: string | null = null;
    if (birthDate.trim()) {
      // If user enters DD/MM/YYYY, convert to YYYY-MM-DD
      const dateMatch = birthDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (dateMatch) {
        const [, day, month, year] = dateMatch;
        formattedBirthDate = `${year}-${month}-${day}`;
      } else {
        // Assume it's already in YYYY-MM-DD format
        formattedBirthDate = birthDate.trim();
      }
    }

    const result = await updateProfile({
      full_name: fullName.trim(),
      phone: phone.trim() || null,
      birth_date: formattedBirthDate || null,
      emergency_contact_name: emergencyContactName.trim() || null,
      emergency_contact_phone: emergencyContactPhone.trim() || null,
      medical_notes: medicalNotes.trim() || null,
    });

    if (result.success) {
      Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
      await refreshUser();
    } else {
      Alert.alert(
        'Erro',
        result.error || 'Não foi possível atualizar o perfil'
      );
    }
  };

  const formatPhone = (text: string) => {
    // Remove all non-digits
    const digits = text.replace(/\D/g, '');
    // Format as (XX) XXXXX-XXXX
    if (digits.length <= 10) {
      return digits.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').trim();
    }
    return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  };

  const formatDate = (text: string) => {
    // Remove all non-digits
    const digits = text.replace(/\D/g, '');
    // Format as DD/MM/YYYY
    if (digits.length <= 2) {
      return digits;
    }
    if (digits.length <= 4) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
  };

  const handlePhoneChange = (text: string) => {
    setPhone(formatPhone(text));
  };

  const handleDateChange = (text: string) => {
    setBirthDate(formatDate(text));
  };

  const handleUploadAvatar = async () => {
    const result = await pickAndUpload('avatar');
    if (result.success && result.url) {
      // Reload avatar from server
      await refreshUser();
      Alert.alert('Sucesso', 'Avatar atualizado com sucesso!');
    } else if (result.error) {
      // Error message is already specific from useUploadImage
      Alert.alert('Erro ao fazer upload', result.error);
    }
  };

  const handleDeleteAvatar = async () => {
    Alert.alert(
      'Remover avatar',
      'Tem certeza que deseja remover seu avatar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteImage('avatar');
            if (success) {
              // Reload avatar from server
              await refreshUser();
              Alert.alert('Sucesso', 'Avatar removido com sucesso!');
            } else {
              Alert.alert('Erro', 'Não foi possível remover o avatar');
            }
          },
        },
      ]
    );
  };

  return (
    <Screen style={styles.container}>
      <Header
        title="Editar Perfil"
        showBackButton
        onBackPress={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <Text style={styles.sectionTitle}>Foto de Perfil</Text>
            <View style={styles.avatarContainer}>
              <Avatar
                src={avatarUrl || undefined}
                name={user?.full_name || user?.email || ''}
                size="xlarge"
              />
              <View style={styles.avatarActions}>
                <TouchableOpacity
                  onPress={handleUploadAvatar}
                  disabled={uploadingImage}
                  style={styles.avatarButton}
                >
                  <Ionicons
                    name="camera-outline"
                    size={20}
                    color={uploadingImage ? '#9CA3AF' : '#6366F1'}
                  />
                  <Text
                    style={[
                      styles.avatarButtonText,
                      uploadingImage && styles.avatarButtonTextDisabled,
                    ]}
                  >
                    {uploadingImage
                      ? 'Enviando...'
                      : avatarUrl
                        ? 'Alterar foto'
                        : 'Adicionar foto'}
                  </Text>
                </TouchableOpacity>
                {avatarUrl && (
                  <TouchableOpacity
                    onPress={handleDeleteAvatar}
                    disabled={uploadingImage}
                    style={styles.avatarButton}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={20}
                      color={uploadingImage ? '#9CA3AF' : '#EF4444'}
                    />
                    <Text
                      style={[
                        styles.avatarButtonText,
                        styles.avatarButtonTextDanger,
                        uploadingImage && styles.avatarButtonTextDisabled,
                      ]}
                    >
                      Remover foto
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>

          {/* User Info Form */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Dados Pessoais</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nome completo *</Text>
              <Input
                value={fullName}
                onChangeText={setFullName}
                placeholder="Seu nome completo"
                editable={!updatingProfile}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <Input
                value={user?.email || ''}
                placeholder="Email"
                editable={false}
                style={styles.inputDisabled}
              />
              <Text style={styles.inputHint}>
                O email não pode ser alterado
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Telefone</Text>
              <Input
                value={phone}
                onChangeText={handlePhoneChange}
                placeholder="(00) 00000-0000"
                keyboardType="phone-pad"
                editable={!updatingProfile}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Data de nascimento</Text>
              <Input
                value={birthDate}
                onChangeText={handleDateChange}
                placeholder="DD/MM/AAAA"
                keyboardType="numeric"
                editable={!updatingProfile}
                maxLength={10}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Função</Text>
              <Input
                value={
                  user?.role === 'admin'
                    ? 'Administrador'
                    : user?.role === 'student'
                      ? 'Aluno'
                      : 'Responsável'
                }
                editable={false}
                style={styles.inputDisabled}
              />
            </View>
          </View>

          {/* Emergency Contact Section */}
          <View style={styles.formSection}>
            <View style={styles.sectionHeader}>
              <Ionicons name="medical-outline" size={20} color="#6366F1" />
              <Text style={styles.sectionTitle}>Informações de Emergência</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nome/Apelido do Contato</Text>
              <Input
                value={emergencyContactName}
                onChangeText={setEmergencyContactName}
                placeholder="Ex: Maria Silva"
                autoCapitalize="words"
                editable={!updatingProfile}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Telefone do Contato</Text>
              <Input
                value={emergencyContactPhone}
                onChangeText={(text) =>
                  setEmergencyContactPhone(formatPhone(text))
                }
                placeholder="(00) 00000-0000"
                keyboardType="phone-pad"
                editable={!updatingProfile}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Observações Médicas</Text>
              <Input
                value={medicalNotes}
                onChangeText={setMedicalNotes}
                placeholder="Informações médicas relevantes..."
                multiline
                numberOfLines={4}
                style={styles.textArea}
                editable={!updatingProfile}
              />
            </View>
          </View>

          {/* Save Button */}
          <View style={styles.saveSection}>
            <Button
              title="Salvar alterações"
              onPress={handleSave}
              loading={updatingProfile}
              fullWidth
            />
          </View>

          {/* Logout */}
          <View style={styles.logoutSection}>
            <Button
              title="Sair"
              onPress={signOut}
              variant="secondary"
              fullWidth
            />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  content: {
    flex: 1,
  },
  avatarSection: {
    marginBottom: 32,
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  avatarContainer: {
    alignItems: 'center',
    gap: 16,
  },
  avatarActions: {
    gap: 12,
    alignItems: 'center',
  },
  avatarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  avatarButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
  },
  avatarButtonTextDanger: {
    color: '#EF4444',
  },
  avatarButtonTextDisabled: {
    color: '#9CA3AF',
  },
  formSection: {
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  inputHint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  inputDisabled: {
    backgroundColor: '#FFFFFF',
    color: '#6B7280',
  },
  saveSection: {
    marginBottom: 24,
  },
  logoutSection: {
    marginTop: 'auto',
    paddingTop: 24,
  },
});
