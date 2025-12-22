import React, { useState, useEffect, useRef } from 'react';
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
import { Screen, LoadingBar, InputOtpCode } from '@gonjiu/ui';
import { useAuth } from '../hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import { getApiUrl } from '../src/config/api';

const API_URL = getApiUrl();

export default function LoginOTPScreen() {
  const params = useLocalSearchParams<{ email: string }>();
  const router = useRouter();
  const { signIn } = useAuth();
  const email = params.email || '';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpKey, setOtpKey] = useState(0);
  const verifyingRef = useRef(false); // Prevent duplicate calls

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => {
        setResendCooldown(resendCooldown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [resendCooldown]);

  const handleVerify = async (otpCode: string) => {
    const codeToVerify = otpCode;

    if (codeToVerify.length !== 6) {
      setError('Digite o código completo');
      return;
    }

    // Prevent duplicate calls
    if (verifyingRef.current || loading) {
      return;
    }

    verifyingRef.current = true;
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: codeToVerify }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText || 'Erro ao verificar código' };
        }
        setError(errorData.error || 'Código inválido');
        setLoading(false);
        setOtpKey((prev) => prev + 1);
        verifyingRef.current = false;
        return;
      }

      const data = await response.json();

      // API should always return access_token and refresh_token
      if (data.access_token && data.refresh_token && data.user) {
        await signIn(data.access_token, data.refresh_token, {
          id: data.user.id,
          email: data.user.email,
          role: data.user.role,
          company_id: data.user.company_id,
          full_name: data.user.full_name,
        });
      } else {
        // This shouldn't happen - API should always return tokens
        console.error(
          'Invalid response from API - missing tokens or user:',
          data
        );
        setError('Erro ao criar sessão. Tente novamente.');
        setLoading(false);
        setOtpKey((prev) => prev + 1);
        verifyingRef.current = false;
      }
    } catch (err) {
      console.error('Verify OTP error:', err);

      // Provide more specific error messages
      if (
        err instanceof TypeError &&
        err.message === 'Network request failed'
      ) {
        setError(
          'Erro de conexão. Verifique se a API está rodando e se EXPO_PUBLIC_API_URL está configurado corretamente.'
        );
        console.error('Network error - API_URL:', API_URL);
      } else {
        setError('Erro de conexão. Tente novamente.');
      }
      setLoading(false);
      verifyingRef.current = false;
    }
    // Note: If signIn succeeds, the component will navigate away, so we don't need to reset verifyingRef
  };

  const handleResend = async () => {
    if (resendCooldown > 0) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Erro ao reenviar código');
        setLoading(false);
        return;
      }

      // Set cooldown (60 seconds)
      setResendCooldown(60);
      // Reset OTP input
      setOtpKey((prev) => prev + 1);
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
      console.error('Resend OTP error:', err);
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
            {/* Title */}
            <Text style={styles.title}>
              Digite o código de 6 dígitos enviado para:
            </Text>
            <Text style={styles.email}>{email}</Text>

            {/* OTP Inputs */}
            <InputOtpCode
              key={otpKey}
              onChange={() => {
                setError('');
              }}
              onComplete={handleVerify}
              error={!!error}
              disabled={loading}
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {/* Resend Code */}
            <View style={styles.resendContainer}>
              <Text style={styles.disclaimerText}>
                Recomendação: Verifique a caixa de entrada e a pasta de spam
              </Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={resendCooldown > 0 || loading}
                style={styles.resendButton}
              >
                <Text
                  style={[
                    styles.resendButtonText,
                    (resendCooldown > 0 || loading) &&
                      styles.resendButtonTextDisabled,
                  ]}
                >
                  {resendCooldown > 0
                    ? `Reenviar em ${resendCooldown}`
                    : 'Reenviar código'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Back link */}
            <TouchableOpacity
              style={styles.backLink}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#000000" />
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
  },
  disclaimerText: {
    fontSize: 12,
    color: '#5E5E5E',
    lineHeight: 20,
  },
  title: {
    fontSize: 24,
    color: '#000000',
    marginBottom: 8,
  },
  email: {
    fontSize: 24,
    color: '#000000',
    marginBottom: 32,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#6B7280',
    marginBottom: 32,
    textAlign: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  otpInput: {
    flex: 1,
    height: 56,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    color: '#000000',
    backgroundColor: '#FFFFFF',
  },
  otpInputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  resendContainer: {
    alignItems: 'flex-start',
    marginBottom: 32,
    marginTop: 16,
    gap: 16,
  },
  resendText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  resendButton: {
    backgroundColor: '#E8E8E8',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  resendButtonText: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    color: '#000000',
  },
  resendButtonTextDisabled: {
    color: '#9CA3AF',
  },
  backLink: {
    backgroundColor: '#E8E8E8',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 46,
    marginTop: 32,
    width: 46,
    height: 46,
  },
});
