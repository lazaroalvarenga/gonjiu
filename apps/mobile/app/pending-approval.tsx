import React from 'react';
import { View, StyleSheet, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, Container } from '@gonjiu/ui';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';

export default function PendingApprovalScreen() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const handleRefresh = async () => {
    await refreshUser();
    // After refresh, the app router will redirect accordingly via index.tsx
  };

  return (
    <Screen style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Container style={[styles.content]}>
          <View style={styles.iconContainer}>
            <Ionicons name="time-outline" size={80} color="#6366f1" />
          </View>

          <Text style={styles.title}>Aguardando Aprovação</Text>

          <Text style={styles.message}>
            Seu cadastro foi recebido com sucesso! Nossa equipe está analisando
            suas informações e em breve você terá acesso completo à plataforma.
          </Text>

          <View style={styles.infoBox}>
            <View style={styles.infoItem}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              <Text style={styles.infoText}>
                Seus dados foram enviados com segurança
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color="#6366f1"
              />
              <Text style={styles.infoText}>
                Você receberá uma notificação quando for aprovado
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="time-outline" size={20} color="#f59e0b" />
              <Text style={styles.infoText}>
                O processo geralmente leva algumas horas
              </Text>
            </View>
          </View>

          <View style={styles.helpBox}>
            <Ionicons name="help-circle-outline" size={24} color="#6b7280" />
            <Text style={styles.helpText}>
              Precisa de ajuda? Entre em contato com a academia através dos
              canais de atendimento.
            </Text>
          </View>

          <Button
            title="Atualizar Status"
            onPress={handleRefresh}
            style={styles.refreshButton}
            variant="secondary"
          />
        </Container>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
    gap: 24,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 16,
  },
  infoBox: {
    width: '100%',
    gap: 16,
    marginTop: 8,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
  },
  helpBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    marginTop: 8,
    width: '100%',
  },
  helpText: {
    flex: 1,
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  refreshButton: {
    marginTop: 16,
    width: '100%',
  },
});
