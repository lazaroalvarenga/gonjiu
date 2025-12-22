import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen } from '@gonjiu/ui';

export default function EmailSentScreen() {
  const params = useLocalSearchParams<{ email: string }>();
  const router = useRouter();
  const email = params.email || '';

  return (
    <Screen style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Title */}
            <Text style={styles.title}>E-mail enviado!</Text>

            {/* Description */}
            <Text style={styles.description}>
              Você recebeu um link para {email ?? 'seu e-mail'} para criar sua
              senha, siga as instruções do link.
            </Text>

            {/* Additional Info */}
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                💡 Não recebeu o e-mail? Verifique sua pasta de spam ou lixo
                eletrônico.
              </Text>
            </View>

            {/* Back button */}
            <TouchableOpacity
              style={styles.backLink}
              onPress={() => router.replace('/login')}
            >
              <Text style={styles.backLinkText}>← Voltar para login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  content: {
    width: '100%',
    maxWidth: 328,
    alignSelf: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    lineHeight: 40,
    color: '#000000',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#5E5E5E',
    marginBottom: 32,
    textAlign: 'center',
  },
  infoBox: {
    backgroundColor: '#F3F3F3',
    borderRadius: 8,
    padding: 16,
    marginBottom: 32,
    width: '100%',
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6B7280',
    textAlign: 'center',
  },
  backLink: {
    paddingVertical: 12,
  },
  backLinkText: {
    fontSize: 16,
    color: '#6366F1',
    fontWeight: '500',
  },
});
