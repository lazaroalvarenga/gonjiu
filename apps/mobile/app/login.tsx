import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen, Button, Input } from '@gonjiu/ui';

// API URL configuration
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';
export default function LoginScreen() {
  const params = useLocalSearchParams<{ email?: string; message?: string }>();
  const [email, setEmail] = useState(params.email || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(params.message || '');
  const router = useRouter();

  useEffect(() => {
    if (params.email) {
      setEmail(params.email);
    }
    if (params.message) {
      setSuccessMessage(params.message);
    }
  }, [params]);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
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

    setLoading(true);
    setError('');

    try {
      // Check if user exists first
      const checkResponse = await fetch(`${API_URL}/auth/check-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const checkData = await checkResponse.json();

      if (!checkResponse.ok) {
        setError(checkData.error || 'Erro ao verificar e-mail');
        setLoading(false);
        return;
      }

      // If user doesn't exist, show message
      if (!checkData.exists) {
        router.push({ pathname: '/user-not-found', params: { email } });
        setLoading(false);
        return;
      }

      // User exists - send OTP
      const otpResponse = await fetch(`${API_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const otpData = await otpResponse.json();

      if (!otpResponse.ok) {
        setError(otpData.error || 'Erro ao enviar código');
        setLoading(false);
        return;
      }

      // Always redirect to OTP screen (security: don't reveal if email exists)
      router.push({ pathname: '/login-otp', params: { email } });
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
      console.error('Send OTP error:', err);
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
            <Text style={styles.title}>Qual é o seu e-mail?</Text>
            {successMessage ? (
              <View style={styles.successContainer}>
                <Text style={styles.successText}>{successMessage}</Text>
              </View>
            ) : null}
            <View style={styles.inputContainer}>
              <Input
                placeholder="Informar e-mail"
                value={email}
                onChangeText={(text: string) => {
                  setEmail(text);
                  setError('');
                  setSuccessMessage(''); // Clear success message when typing
                }}
                onSubmitEditing={handleContinue}
                returnKeyType="next"
                keyboardType="email-address"
                autoCapitalize="none"
                autoFocus={!params.email}
                error={!!error}
                editable={!loading}
              />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            {/* Continue Button */}
            <View style={styles.buttonContainer}>
              <Button
                title="Continuar"
                onPress={handleContinue}
                loading={loading}
                disabled={!email.trim()}
                fullWidth
              />
            </View>

            {/* Terms */}
            <Text style={styles.termsText}>
              Ao continuar, você concorda com nossos Termos de Uso e Política de
              Privacidade.
            </Text>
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
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
  },
  title: {
    fontSize: 24,
    lineHeight: 40,
    color: '#000000',
    marginBottom: 8,
  },
  inputContainer: {
    marginBottom: 16,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '500',
    marginTop: 8,
  },
  successContainer: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#86EFAC',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  successText: {
    fontSize: 14,
    color: '#166534',
    textAlign: 'center',
  },
  buttonContainer: {
    marginBottom: 16,
  },
  termsText: {
    fontSize: 12,
    color: '#5E5E5E',
    lineHeight: 20,
  },
});
