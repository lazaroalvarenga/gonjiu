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
import { Screen, PasswordInput } from '@gonjiu/ui';

// API URL configuration
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

export default function LoginPasswordScreen() {
  const params = useLocalSearchParams<{ email: string; fullName?: string }>();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const email = params.email || '';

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
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Welcome Message */}
            <Text style={styles.welcomeMessage}>
              Obrigado por retornar. Faça login para continuar.
            </Text>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <PasswordInput
                placeholder="Insira sua senha"
                value={password}
                onChangeText={(text: string) => {
                  setPassword(text);
                  setError('');
                }}
                error={!!error}
                editable={!loading}
                autoFocus
              />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            {/* Secondary Action Buttons */}
            <View style={styles.secondaryButtonsContainer}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => {
                  // TODO: Implement forgot password flow
                  console.log('Forgot password');
                }}
              >
                <Text style={styles.secondaryButtonText}>
                  Esqueci minha senha
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => {
                  // TODO: Implement more options (e.g., social login, help)
                  console.log('More options');
                }}
              >
                <Text style={styles.secondaryButtonText}>Mais opções</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Navigation Buttons - Fixed at bottom */}
        <View style={styles.navigationContainer}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonIcon}>←</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.forwardButton,
              (loading || !password.trim()) && styles.forwardButtonDisabled,
            ]}
            onPress={handleLogin}
            disabled={loading || !password.trim()}
          >
            <Text style={styles.forwardButtonText}>Avançar</Text>
            <Text style={styles.forwardButtonIcon}>→</Text>
          </TouchableOpacity>
        </View>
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
    paddingTop: 48,
    paddingBottom: 120, // Space for fixed navigation buttons
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  welcomeMessage: {
    fontSize: 16,
    lineHeight: 24,
    color: '#000000',
    marginBottom: 32,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 24,
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    marginTop: 8,
  },
  secondaryButtonsContainer: {
    gap: 12,
    marginTop: 8,
  },
  secondaryButton: {
    backgroundColor: '#E8E8E8',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '500',
  },
  navigationContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    paddingBottom: 40, // Safe area for iOS
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8E8E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonIcon: {
    fontSize: 20,
    color: '#000000',
    fontWeight: '600',
  },
  forwardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8E8E8',
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    minWidth: 120,
  },
  forwardButtonDisabled: {
    opacity: 0.5,
  },
  forwardButtonText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '500',
    marginRight: 8,
  },
  forwardButtonIcon: {
    fontSize: 18,
    color: '#000000',
    fontWeight: '600',
  },
});
