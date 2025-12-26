import React from 'react';
import { View, StyleSheet, Text, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Card, Button } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';

export default function InstructorSupportScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const handleContactSupport = () => {
    Alert.alert(
      'Contatar suporte',
      'Entre em contato com a administração da escola diretamente. Suas questões serão resolvidas em breve.',
      [{ text: 'OK' }]
    );
  };

  return (
    <Screen style={styles.container}>
      <Header
        title="Suporte"
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Short Reassurance Message */}
        <View style={styles.messageSection}>
          <Text style={styles.messageText}>
            Precisa de ajuda? Entre em contato com a administração. Estamos aqui
            para apoiar seu trabalho.
          </Text>
        </View>

        {/* Primary Contact Option */}
        <Card padding="medium" style={styles.contactCard}>
          <View style={styles.contactHeader}>
            <Ionicons name="chatbubble-outline" size={24} color="#111827" />
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Falar com suporte</Text>
              <Text style={styles.contactDescription}>
                Entre em contato diretamente com a administração da escola
              </Text>
            </View>
          </View>
          <Button
            title="Contatar suporte"
            onPress={handleContactSupport}
            fullWidth
            variant="primary"
            style={styles.contactButton}
          />
        </Card>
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
  messageSection: {
    marginBottom: 24,
  },
  messageText: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 20,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  contactDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  contactButton: {
    marginTop: 8,
  },
});
