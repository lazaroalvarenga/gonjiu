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
import { Screen, Button, PasswordInput } from '@gonjiu/ui';
// API URL configuration
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

export default function FirstAccessScreen() {
  const params = useLocalSearchParams<{ email: string; fullName?: string }>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const email = params.email || '';

  const handleCreatePassword = async () => {
    if (!password.trim()) {
      setError('Digite uma senha');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/create-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Erro ao criar senha');
        setLoading(false);
        return;
      }

      // After creating password, login automatically
      const loginResponse = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        // Password created but login failed - redirect to login
        router.replace('/login-password');
        return;
      }

      // TODO: Store session and redirect
      if (loginData.user?.role === 'admin') {
        router.replace('/(admin)/dashboard');
      } else {
        router.replace('/(student)/home');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
      console.error('Create password error:', err);
    } finally {
      setLoading(false);
    }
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
            <Text style={styles.title}>Crie uma senha para</Text>
            <Text style={styles.email}>{email}</Text>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <PasswordInput
                placeholder="Digite sua senha"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError('');
                }}
                error={!!error}
                editable={!loading}
              />
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <PasswordInput
                placeholder="Confirmar senha"
                value={confirmPassword}
                onChangeText={(text: string) => {
                  setConfirmPassword(text);
                  setError('');
                }}
                error={!!error}
                editable={!loading}
              />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            {/* Create Password Button */}
            <View style={styles.buttonContainer}>
              <Button
                title="Criar senha"
                onPress={handleCreatePassword}
                disabled={
                  loading || !password.trim() || !confirmPassword.trim()
                }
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
    marginBottom: 8,
  },
  email: {
    fontSize: 16, // Base Web Body: 16px
    lineHeight: 24, // Base Web: 24px
    color: '#6B7280', // Slate 500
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
