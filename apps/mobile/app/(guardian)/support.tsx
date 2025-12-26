import React, { useEffect } from 'react';
import { View, StyleSheet, Text, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Card, Button } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useStudentContext } from '../../contexts/StudentContext';
import { Ionicons } from '@expo/vector-icons';

export default function GuardianSupportScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { selectedStudent } = useStudentContext();

  // Redirect if no student selected
  useEffect(() => {
    if (!selectedStudent) {
      router.replace('/(guardian)/select-student');
    }
  }, [selectedStudent, router]);

  if (!selectedStudent) {
    return null;
  }

  const handleContactSupport = () => {
    Alert.alert(
      'Contatar suporte',
      'Entre em contato com a escola diretamente para esclarecimentos ou assistência. A escola responderá em breve.',
      [{ text: 'OK' }]
    );
  };

  return (
    <Screen style={styles.container}>
      <Header
        title={`Suporte - ${selectedStudent.full_name}`}
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Brief Explanation */}
        <View style={styles.explanationSection}>
          <Text style={styles.explanationText}>
            Precisa de ajuda ou esclarecimentos sobre{' '}
            {selectedStudent.full_name}? Entre em contato com a escola. Suas
            dúvidas serão respondidas diretamente pela equipe.
          </Text>
        </View>

        {/* Primary Contact Option */}
        <Card padding="medium" style={styles.contactCard}>
          <View style={styles.contactHeader}>
            <Ionicons name="chatbubble-outline" size={24} color="#111827" />
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Falar com suporte</Text>
              <Text style={styles.contactDescription}>
                Entre em contato com a escola para esclarecimentos sobre
                matrícula, pagamentos ou progresso do aluno.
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
  explanationSection: {
    marginBottom: 24,
  },
  explanationText: {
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
