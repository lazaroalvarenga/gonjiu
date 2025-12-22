import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Controller } from 'react-hook-form';
import { Screen, Button, Input, LoadingBar, CompanyLogo } from '@gonjiu/ui';
import { useConfigureCompany } from '../../../hooks/useConfigureCompany';
import { useUploadImage } from '../../../hooks/useUploadImage';
import { Ionicons } from '@expo/vector-icons';

export default function ConfigureCompanyScreen() {
  const router = useRouter();
  const {
    form,
    onSubmit,
    loading,
    loadingInitial,
    error,
    logoUrl,
    setLogoUrl,
    refetch,
  } = useConfigureCompany();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;
  const {
    pickAndUpload,
    deleteImage,
    uploading: uploadingImage,
  } = useUploadImage();

  const handleFormSubmit = async (data: any) => {
    const success = await onSubmit(data);
    if (success) {
      router.back();
    }
  };

  const handleUploadLogo = async () => {
    const result = await pickAndUpload('logo');
    if (result.success && result.url) {
      setLogoUrl(result.url);
      // Refetch company data to get updated logo_url
      await refetch();
      Alert.alert('Sucesso', 'Logo atualizado com sucesso!');
    } else if (result.error) {
      Alert.alert('Erro', result.error);
    }
  };

  const handleDeleteLogo = async () => {
    Alert.alert('Remover logo', 'Tem certeza que deseja remover o logo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          const success = await deleteImage('logo');
          if (success) {
            setLogoUrl(null);
            await refetch();
            Alert.alert('Sucesso', 'Logo removido com sucesso!');
          } else {
            Alert.alert('Erro', 'Não foi possível remover o logo');
          }
        },
      },
    ]);
  };

  if (loadingInitial) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <Text>Carregando...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <LoadingBar visible={loading} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Text style={styles.title}>Configurar dados da escola</Text>
            <Text style={styles.subtitle}>
              Configure o nome da escola e chave PIX para receber pagamentos
            </Text>

            {/* Logo Upload Section */}
            <View style={styles.logoSection}>
              <Text style={styles.label}>Logo da escola</Text>
              <View style={styles.logoContainer}>
                <CompanyLogo
                  src={logoUrl || undefined}
                  companyName={form.watch('name') || 'Escola'}
                  size="large"
                />
                <View style={styles.logoActions}>
                  <TouchableOpacity
                    onPress={handleUploadLogo}
                    disabled={uploadingImage || loading}
                    style={styles.logoButton}
                  >
                    <Ionicons
                      name="camera-outline"
                      size={20}
                      color={uploadingImage || loading ? '#9CA3AF' : '#6366F1'}
                    />
                    <Text
                      style={[
                        styles.logoButtonText,
                        (uploadingImage || loading) &&
                          styles.logoButtonTextDisabled,
                      ]}
                    >
                      {uploadingImage
                        ? 'Enviando...'
                        : logoUrl
                          ? 'Alterar'
                          : 'Adicionar'}
                    </Text>
                  </TouchableOpacity>
                  {logoUrl && (
                    <TouchableOpacity
                      onPress={handleDeleteLogo}
                      disabled={uploadingImage || loading}
                      style={styles.logoButton}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color={
                          uploadingImage || loading ? '#9CA3AF' : '#EF4444'
                        }
                      />
                      <Text
                        style={[
                          styles.logoButtonText,
                          styles.logoButtonTextDanger,
                          (uploadingImage || loading) &&
                            styles.logoButtonTextDisabled,
                        ]}
                      >
                        Remover
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nome da escola</Text>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Ex: Academia de Jiu-Jitsu"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoFocus
                    editable={!loading}
                    error={!!errors.name}
                  />
                )}
              />
              {errors.name && (
                <Text style={styles.errorText}>{errors.name.message}</Text>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Chave PIX</Text>
              <Controller
                control={control}
                name="pix_key"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Ex: escola@email.com ou 11999999999"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="default"
                    editable={!loading}
                    error={!!errors.pix_key}
                  />
                )}
              />
              {errors.pix_key && (
                <Text style={styles.errorText}>{errors.pix_key.message}</Text>
              )}
              <Text style={styles.hint}>
                Pode ser email, telefone ou chave aleatória
              </Text>
            </View>

            {error && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.buttonContainer}>
              <Button
                title="Salvar"
                onPress={handleSubmit(handleFormSubmit)}
                disabled={loading}
                fullWidth
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
    lineHeight: 24,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    marginTop: 4,
    marginBottom: 4,
  },
  buttonContainer: {
    marginTop: 'auto',
    paddingTop: 24,
  },
  logoSection: {
    marginBottom: 32,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 12,
  },
  logoActions: {
    flex: 1,
    gap: 12,
  },
  logoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  logoButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
  },
  logoButtonTextDanger: {
    color: '#EF4444',
  },
  logoButtonTextDisabled: {
    color: '#9CA3AF',
  },
});
