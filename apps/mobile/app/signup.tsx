import React, { useState } from 'react';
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
import { Screen, Button, Input } from '@gonjiu/ui';

export default function SignUpScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email || '');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateName = (name: string): boolean => {
    const parts = name.trim().split(' ');
    return parts.length >= 2 && parts.every((part) => part.length > 0);
  };

  const handleContinue = async () => {
    if (!email.trim()) {
      setError('Digite seu e-mail');
      return;
    }

    if (!validateEmail(email)) {
      setError('E-mail inválido');
      return;
    }

    if (!fullName.trim()) {
      setError('Digite seu nome completo');
      return;
    }

    if (!validateName(fullName)) {
      setError('Digite seu nome e sobrenome');
      return;
    }

    setError('');
    // TODO: Implement signup flow (requires company selection)
    // For now, redirect to first access to create password
    router.push({ pathname: '/first-access', params: { email, fullName } });
  };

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
            {/* Back button */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            {/* Title */}
            <Text style={styles.title}>Qual é o seu nome?</Text>

            {/* Name Input */}
            <View style={styles.inputContainer}>
              <Input
                placeholder="João Silva"
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  setError('');
                }}
                autoCapitalize="words"
                error={!!error && !fullName.trim()}
                editable={true}
              />
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Input
                placeholder="seu@email.com"
                value={email}
                onChangeText={(text: string) => {
                  setEmail(text);
                  setError('');
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                error={!!error && !email.trim()}
                editable={true}
              />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            {/* Continue Button */}
            <View style={styles.buttonContainer}>
              <Button
                title="Continuar"
                onPress={handleContinue}
                disabled={!email.trim() || !fullName.trim()}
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
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 32,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  backButton: {
    marginBottom: 32,
    width: 40,
  },
  backButtonText: {
    fontSize: 24,
    color: '#000000',
  },
  title: {
    fontSize: 32, // Base Web H1: 32px
    fontWeight: '600', // Semibold
    lineHeight: 40, // Base Web: 40px
    color: '#000000',
    marginBottom: 24, // Base Web: 24px
  },
  inputContainer: {
    marginBottom: 16, // Base Web: 16px entre inputs
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    marginTop: 8,
  },
  buttonContainer: {
    marginTop: 'auto',
  },
});
