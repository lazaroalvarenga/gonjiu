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
import { Screen, Button, Input } from '@gonjiu/ui';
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
      const response = await fetch(`${API_URL}/auth/check-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Erro ao verificar e-mail');
        setLoading(false);
        return;
      }

      // Redirect based on response
      if (!data.exists) {
        // New user - go to signup
        router.push({ pathname: '/signup', params: { email } });
      } else if (data.exists && data.has_password) {
        // Existing user with password - go to password screen
        router.push({
          pathname: '/login-password',
          params: { email, fullName: data.full_name || '' },
        });
      } else {
        // Existing user without password - go to first access
        router.push({
          pathname: '/first-access',
          params: { email, fullName: data.full_name || '' },
        });
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
      console.error('Check email error:', err);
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
            {/* Logo placeholder */}
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>Gonjiu</Text>
            </View>

            {/* Title */}
            <Text style={styles.title}>Qual é o seu e-mail?</Text>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Input
                placeholder="Informar e-mail"
                value={email}
                onChangeText={(text: string) => {
                  setEmail(text);
                  setError('');
                }}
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
                variant="secondary"
                onPress={() => {
                  // TODO: Implement Google Sign-In
                  console.log('Google Sign-In');
                }}
                fullWidth
              />
              <View style={styles.socialSpacing} />
              <Button
                title="Continuar com a Apple"
                variant="secondary"
                onPress={() => {
                  // TODO: Implement Apple Sign-In
                  console.log('Apple Sign-In');
                }}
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
    maxWidth: 400,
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
    fontSize: 32, // Base Web H1: 32px
    fontWeight: '600', // Semibold
    lineHeight: 40, // Base Web: 40px
    color: '#000000',
    marginBottom: 24, // Base Web: 24px
  },
  inputContainer: {
    marginBottom: 24, // Base Web: 24px entre input e botão
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    marginTop: 8,
  },
  buttonContainer: {
    marginBottom: 24,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#6B7280',
  },
  socialContainer: {
    marginBottom: 32,
  },
  socialSpacing: {
    height: 16,
  },
  termsText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 16,
  },
});
