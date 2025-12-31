import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  LoadingBar,
  Header,
  tokens,
  IconDanger,
  Card,
  Container,
} from '@gonjiu/ui';
import { Ionicons } from '@expo/vector-icons';
import { useInvites } from '../../../hooks/useInvites';
import { InviteResponse } from '@gonjiu/types';

export default function InviteStudentScreen() {
  const router = useRouter();
  const { getPublicInvite, copyToClipboard, shareInvite, loading } =
    useInvites();
  const [publicInvite, setPublicInvite] = useState<InviteResponse | null>(null);

  useEffect(() => {
    loadPublicInvite();
  }, []);

  const loadPublicInvite = async () => {
    const invite = await getPublicInvite();
    if (invite) {
      setPublicInvite(invite);
    }
  };

  const handleCopyLink = async () => {
    if (publicInvite) {
      await copyToClipboard(publicInvite.invite_url);
    }
  };

  const handleShare = async () => {
    if (publicInvite) {
      await shareInvite(publicInvite);
    }
  };

  return (
    <Screen style={styles.container}>
      <LoadingBar visible={loading && !publicInvite} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Header onGoBack={() => router.back()} />
        <Container style={[{ gap: 24 }]}>
          <View>
            <Text style={styles.title}>Link de convite</Text>
            <Text style={styles.subtitle}>
              Compartilhe este link em grupos do WhatsApp, redes sociais ou por
              qualquer meio. Múltiplos alunos podem usar o mesmo link e ele não
              expira.
            </Text>
          </View>
          {loading && !publicInvite ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Carregando link...</Text>
            </View>
          ) : publicInvite ? (
            <>
              <View style={styles.infoBox}>
                <IconDanger />
                <Text style={styles.infoText}>
                  Todos os cadastros via este link começarão como Leads até
                  serem aprovados pelo administrador.
                </Text>
              </View>

              <View style={styles.linkContainer}>
                <Text style={styles.linkLabel}>Link de Cadastro:</Text>
                <Card style={styles.linkBox} onPress={handleCopyLink}>
                  <Text style={styles.linkText} numberOfLines={2}>
                    {publicInvite.invite_url}
                  </Text>
                  <Ionicons
                    name="copy-outline"
                    size={18}
                    color={tokens.colors.text}
                  />
                </Card>
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  onPress={handleShare}
                  disabled={loading}
                  style={styles.button}
                >
                  <Text style={styles.buttonText}>Compartilhar</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={48} color="#ef4444" />
              <Text style={styles.errorText}>
                Erro ao carregar o link. Tente novamente.
              </Text>
              <TouchableOpacity
                onPress={loadPublicInvite}
                disabled={loading}
                style={styles.retryButton}
              >
                <Text style={styles.retryButtonText}>Tentar Novamente</Text>
              </TouchableOpacity>
            </View>
          )}
        </Container>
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
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    color: '#000000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#6B7280',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    fontSize: 14,
    color: '#6B7280',
  },
  errorContainer: {
    alignItems: 'center',
    padding: 32,
    gap: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    textAlign: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFEFE0',
    borderRadius: 8,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 20,
    color: '#A2514D',
  },
  linkContainer: {
    gap: 8,
  },
  linkLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  linkBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    gap: 12,
  },
  linkText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#E8E8E8',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonPrimary: {
    backgroundColor: '#000000',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    color: '#000000',
  },
  actionButtonTextPrimary: {
    color: '#FFFFFF',
  },
  actionButtonTextDisabled: {
    color: '#9CA3AF',
  },
  retryButton: {
    backgroundColor: '#E8E8E8',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    color: '#000000',
  },
  button: {
    backgroundColor: '#E8E8E8',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    color: '#000000',
  },
  backLink: {
    backgroundColor: '#E8E8E8',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 46,
    marginTop: 32,
    width: 46,
    height: 46,
  },
});
