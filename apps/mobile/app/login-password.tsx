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

export default function LoginPasswordScreen() {
  const params = useLocalSearchParams<{ email: string; fullName?: string }>();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const email = params.email || '';
  const fullName = params.fullName || '';

  const handleLogin = async () => {
    if (!password.trim()) {
      setError('Digite sua senha');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Senha incorreta');
        setLoading(false);
        return;
      }

      // TODO: Store session and redirect to appropriate screen based on role
      if (data.user?.role === 'admin') {
        router.replace('/(admin)/dashboard');
      } else {
        router.replace('/(student)/home');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
      console.error('Login error:', err);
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

            {/* Greeting */}
            {fullName && (
              <Text style={styles.greeting}>Olá, {fullName.split(' ')[0]}</Text>
            )}

            {/* Title */}
            <Text style={styles.title}>Digite sua senha para</Text>
            <Text style={styles.email}>{email}</Text>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <PasswordInput
                placeholder="Digite sua senha"
                value={password}
                onChangeText={(text: string) => {
                  setPassword(text);
                  setError('');
                }}
                error={!!error}
                editable={!loading}
              />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            {/* Forgot Password */}
            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={() => {
                // TODO: Implement forgot password flow
                console.log('Forgot password');
              }}
            >
              <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <View style={styles.buttonContainer}>
              <Button
                title="Entrar"
                onPress={handleLogin}
                disabled={loading || !password.trim()}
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
  greeting: {
    fontSize: 24, // Base Web H2: 24px
    fontWeight: '600', // Semibold
    lineHeight: 32, // Base Web: 32px
    color: '#000000',
    marginBottom: 8,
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
  forgotPassword: {
    marginBottom: 32,
  },
  forgotPasswordText: {
    fontSize: 16,
    color: '#6366F1',
  },
  buttonContainer: {
    marginTop: 'auto',
  },
});
