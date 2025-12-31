import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  ActivityIndicator,
  Switch,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  Header,
  LoadingBar,
  Card,
  Input,
  Button,
  CompanyLogo,
} from '@gonjiu/ui';
import { useCompany } from '../../hooks/useCompany';
import { useConfigureCompany } from '../../hooks/useConfigureCompany';
import { Ionicons } from '@expo/vector-icons';

export default function AdminSettingsScreen() {
  const router = useRouter();
  const { company, loading: companyLoading, refetch } = useCompany();
  const {
    form,
    onSubmit,
    loading: saving,
    logoUrl,
    uploadLogo,
    deleteLogo,
    uploadingLogo,
  } = useConfigureCompany();

  const {
    setValue,
    watch,
    formState: { errors },
  } = form;

  // Notification preferences (basic)
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [paymentNotifications, setPaymentNotifications] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize form with company data
  useEffect(() => {
    if (company) {
      setValue('name', company.name || '');
      setValue('pix_key', company.pix_key || '');
      // TODO: Load notification preferences when backend supports it
      setEmailNotifications(true);
      setPaymentNotifications(true);
      setHasChanges(false);
    }
  }, [company, setValue]);

  // Track changes
  useEffect(() => {
    if (company) {
      const nameChanged = watch('name') !== (company.name || '');
      const pixKeyChanged = watch('pix_key') !== (company.pix_key || '');
      // TODO: Track notification preference changes when backend supports it
      setHasChanges(nameChanged || pixKeyChanged);
    }
  }, [watch('name'), watch('pix_key'), company]);

  const handleSave = async () => {
    const success = await onSubmit({
      name: watch('name'),
      pix_key: watch('pix_key'),
    });

    if (success) {
      Alert.alert('Sucesso', 'Configurações salvas com sucesso!');
      await refetch();
      setHasChanges(false);
    }
  };

  const handleNotificationToggle = (
    type: 'email' | 'payment',
    value: boolean
  ) => {
    if (type === 'email') {
      setEmailNotifications(value);
    } else {
      setPaymentNotifications(value);
    }
    // TODO: Save notification preferences when backend supports it
    Alert.alert(
      'Notificações',
      'As preferências de notificação serão salvas automaticamente quando implementadas.'
    );
  };

  if (companyLoading) {
    return (
      <Screen style={styles.container}>
        <Header>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Configurações</Text>
          <View style={styles.headerRight} />
        </Header>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#111827" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Configurações</Text>
        <View style={styles.headerRight} />
      </Header>
      <LoadingBar visible={saving} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Academy Basic Information */}
        <Card padding="medium" style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="business-outline" size={20} color="#6366F1" />
            <Text style={styles.sectionTitle}>Informações Básicas</Text>
          </View>

          {/* Logo Upload Section */}
          <View style={styles.logoSection}>
            <Text style={styles.label}>Logo da Academia</Text>
            <View style={styles.logoContainer}>
              <CompanyLogo
                src={logoUrl || undefined}
                companyName={watch('name') || company?.name || ''}
                size="large"
              />
              <View style={styles.logoActions}>
                <TouchableOpacity
                  style={styles.logoButton}
                  onPress={async () => {
                    const success = await uploadLogo();
                    if (success) {
                      await refetch();
                    }
                  }}
                  disabled={uploadingLogo}
                >
                  <Ionicons
                    name="camera-outline"
                    size={20}
                    color={uploadingLogo ? '#9CA3AF' : '#6366F1'}
                  />
                  <Text
                    style={[
                      styles.logoButtonText,
                      uploadingLogo && styles.logoButtonTextDisabled,
                    ]}
                  >
                    {uploadingLogo ? 'Enviando...' : 'Alterar logo'}
                  </Text>
                </TouchableOpacity>
                {logoUrl && (
                  <TouchableOpacity
                    style={[styles.logoButton, styles.logoButtonDanger]}
                    onPress={async () => {
                      Alert.alert(
                        'Remover Logo',
                        'Tem certeza que deseja remover o logo?',
                        [
                          { text: 'Cancelar', style: 'cancel' },
                          {
                            text: 'Remover',
                            style: 'destructive',
                            onPress: async () => {
                              const success = await deleteLogo();
                              if (success) {
                                await refetch();
                              }
                            },
                          },
                        ]
                      );
                    }}
                    disabled={uploadingLogo}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={20}
                      color={uploadingLogo ? '#9CA3AF' : '#EF4444'}
                    />
                    <Text
                      style={[
                        styles.logoButtonText,
                        styles.logoButtonTextDanger,
                        uploadingLogo && styles.logoButtonTextDisabled,
                      ]}
                    >
                      Remover
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
            <Text style={styles.hint}>
              Tamanho recomendado: 512x512px. Formatos: JPG ou PNG (máx. 5MB)
            </Text>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Nome da academia</Text>
            <Input
              value={watch('name')}
              onChangeText={(text) => setValue('name', text)}
              placeholder="Ex: Academia de Jiu-Jitsu"
              error={!!errors.name}
            />
            {errors.name && (
              <Text style={styles.errorText}>{errors.name.message}</Text>
            )}
          </View>
        </Card>

        {/* Payment Method Setup */}
        <Card padding="medium" style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="card-outline" size={20} color="#6366F1" />
            <Text style={styles.sectionTitle}>Método de Pagamento</Text>
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Chave PIX</Text>
            <Input
              value={watch('pix_key')}
              onChangeText={(text) => setValue('pix_key', text)}
              placeholder="Ex: escola@email.com ou 11999999999"
              error={!!errors.pix_key}
            />
            {errors.pix_key && (
              <Text style={styles.errorText}>{errors.pix_key.message}</Text>
            )}
            <Text style={styles.hint}>
              Pode ser email, telefone ou chave aleatória
            </Text>
          </View>
        </Card>

        {/* Notification Preferences (Basic) */}
        <Card padding="medium" style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="notifications-outline" size={20} color="#6366F1" />
            <Text style={styles.sectionTitle}>Notificações</Text>
          </View>
          <View style={styles.switchGroup}>
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <Text style={styles.switchLabel}>Notificações por email</Text>
                <Text style={styles.switchDescription}>
                  Receber notificações importantes por email
                </Text>
              </View>
              <Switch
                value={emailNotifications}
                onValueChange={(value) =>
                  handleNotificationToggle('email', value)
                }
                trackColor={{ false: '#D1D5DB', true: '#6366F1' }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <Text style={styles.switchLabel}>
                  Notificações de pagamento
                </Text>
                <Text style={styles.switchDescription}>
                  Receber alertas sobre pagamentos e faturas
                </Text>
              </View>
              <Switch
                value={paymentNotifications}
                onValueChange={(value) =>
                  handleNotificationToggle('payment', value)
                }
                trackColor={{ false: '#D1D5DB', true: '#6366F1' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </Card>

        {/* Save Button */}
        <Button
          title="Salvar alterações"
          onPress={handleSave}
          loading={saving}
          disabled={!hasChanges}
          fullWidth
          kind="primary"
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
  sectionCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  formGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  hint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  switchGroup: {
    gap: 16,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchInfo: {
    flex: 1,
    marginRight: 16,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  switchDescription: {
    fontSize: 12,
    color: '#6B7280',
  },
  saveButton: {
    marginTop: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#111827',
  },
  headerRight: {
    width: 24,
  },
  logoSection: {
    marginBottom: 24,
    gap: 12,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  logoActions: {
    flex: 1,
    gap: 8,
  },
  logoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  logoButtonDanger: {
    borderColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
  },
  logoButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  logoButtonTextDanger: {
    color: '#EF4444',
  },
  logoButtonTextDisabled: {
    color: '#9CA3AF',
  },
});
