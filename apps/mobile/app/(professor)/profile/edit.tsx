import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, Avatar, Header } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useUploadImage } from '../../../hooks/useUploadImage';
import { Ionicons } from '@expo/vector-icons';

export default function ProfessorEditProfileScreen() {
  const router = useRouter();
  const { user, avatarUrl, signOut, refreshUser } = useAuth();
  const {
    pickAndUpload,
    deleteImage,
    uploading: uploadingImage,
  } = useUploadImage();

  const handleUploadAvatar = async () => {
    const result = await pickAndUpload('avatar');
    if (result.success && result.url) {
      // Reload avatar from server
      await refreshUser();
      Alert.alert('Sucesso', 'Avatar atualizado com sucesso!');
    } else if (result.error) {
      Alert.alert('Erro', result.error);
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

          {/* User Info */}
          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nome</Text>
              <Text style={styles.infoValue}>
                {user?.full_name || 'Não informado'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>
                {user?.email || 'Não informado'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Função</Text>
              <Text style={styles.infoValue}>
                {user?.role === 'admin'
                  ? 'Administrador'
                  : user?.role === 'professor'
                    ? 'Professor'
                    : user?.role === 'student'
                      ? 'Aluno'
                      : 'Responsável'}
              </Text>
            </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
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
  infoSection: {
    marginBottom: 32,
    gap: 16,
  },
  infoRow: {
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#111827',
  },
  logoutSection: {
    marginTop: 'auto',
    paddingTop: 24,
  },
});
