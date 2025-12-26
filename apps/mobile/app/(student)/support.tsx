import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Card, Button } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useCompany } from '../../hooks/useCompany';
import { Ionicons } from '@expo/vector-icons';

export default function SupportScreen() {
  const { user, avatarUrl } = useAuth();
  const router = useRouter();
  const { company } = useCompany();

  const handleContactSupport = () => {
    // For now, show a simple message since Company doesn't have contact fields
    // This can be extended when contact information is added to the Company schema
    Alert.alert(
      'Contato',
      'Entre em contato com a escola diretamente para suporte. As informações de contato estão sendo configuradas.',
      [{ text: 'OK' }]
    );
  };

  return (
    <Screen style={styles.container}>
      <Header
        title="Suporte"
        showBackButton
        onBackPress={() => router.back()}
        showAvatar
        avatarProps={{
          src: avatarUrl || undefined,
          name: user?.full_name || user?.email || '',
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Short Explanation */}
        <View style={styles.explanationSection}>
          <Text style={styles.explanationText}>
            Precisa de ajuda? Entre em contato com a escola. Estamos aqui para
            ajudar.
          </Text>
        </View>

        {/* Primary Contact Option */}
        <Card style={styles.contactCard}>
          <View style={styles.contactHeader}>
            <Ionicons name="chatbubble-outline" size={24} color="#111827" />
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Falar com suporte</Text>
              <Text style={styles.contactDescription}>
                Entre em contato diretamente com a escola
              </Text>
            </View>
          </View>
          <Button
            title="Contatar suporte"
            onPress={handleContactSupport}
            fullWidth
            style={styles.contactButton}
          />
        </Card>

        {/* Secondary Self-Help Links */}
        <View style={styles.helpSection}>
          <Text style={styles.helpTitle}>Perguntas frequentes</Text>
          <Card style={styles.helpCard}>
            <TouchableOpacity
              style={styles.helpItem}
              onPress={() => router.push('/(student)/invoices' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="receipt-outline" size={20} color="#6B7280" />
              <Text style={styles.helpItemText}>Ver minhas faturas</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
            <View style={styles.helpDivider} />
            <TouchableOpacity
              style={styles.helpItem}
              onPress={() => router.push('/(student)/profile' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="person-outline" size={20} color="#6B7280" />
              <Text style={styles.helpItemText}>
                Editar informações pessoais
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </Card>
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
    padding: 24,
    gap: 24,
  },
  explanationSection: {
    marginBottom: 8,
  },
  explanationText: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  contactCard: {
    padding: 20,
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
    marginBottom: 4,
  },
  contactDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  contactButton: {
    marginTop: 8,
  },
  helpSection: {
    gap: 12,
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  helpCard: {
    padding: 0,
    overflow: 'hidden',
  },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  helpItemText: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  helpDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginLeft: 48,
  },
});
