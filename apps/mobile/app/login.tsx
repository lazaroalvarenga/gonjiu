import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  Button,
  Input,
  IconGoogle,
  IconApple,
  LoadingBar,
} from '@gonjiu/ui';

// API URL configuration
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';
export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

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
      <LoadingBar visible={loading} />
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
            <View style={styles.inputContainer}>
              <Input
                placeholder="Informar e-mail"
                value={email}
                onChangeText={(text: string) => {
                  setEmail(text);
                  setError('');
                }}
                onSubmitEditing={handleContinue}
                returnKeyType="next"
                keyboardType="email-address"
                autoCapitalize="none"
                autoFocus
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
                disabled={loading || !email.trim()}
                fullWidth
              />
            </View>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>ou</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Social Login Buttons */}
            <View style={styles.socialContainer}>
              <Button
                title="Continuar com o Google"
                icon={<IconGoogle />}
                variant="secondary"
                onPress={() => {
                  // TODO: Implement Google Sign-In
                  console.log('Google Sign-In');
                }}
                fullWidth
              />
              {/* Apple Sign-In only available on iOS */}
              {Platform.OS === 'ios' && (
                <Button
                  title="Continuar com a Apple"
                  icon={<IconApple />}
                  variant="secondary"
                  onPress={() => {
                    // TODO: Implement Apple Sign-In
                    console.log('Apple Sign-In');
                  }}
                  fullWidth
                />
              )}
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
  buttonContainer: {
    marginBottom: 16,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#BBBBBB',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#000000',
  },
  socialContainer: {
    marginBottom: 16,
    gap: 8,
  },
  termsText: {
    fontSize: 12,
    color: '#5E5E5E',
    lineHeight: 20,
  },
});
