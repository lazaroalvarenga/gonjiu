import React, { useState, useEffect } from 'react';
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
import { Screen, PasswordInput, Button } from '@gonjiu/ui';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

export default function SetPasswordScreen() {
  const params = useLocalSearchParams<{
    token?: string;
    access_token?: string;
    type?: string;
  }>();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);

  // Extract token from URL - Our API uses query param: ?token=...
  const extractToken = (): string | null => {
    // Our API sends token as query param
    if (params.token) {
      return params.token;
    }

    return null;
  };

  const token = extractToken();

  useEffect(() => {
    if (!token) {
      setError('Token inválido ou ausente. Verifique o link do e-mail.');
      setTokenValid(false);
    } else {
      setTokenValid(true);
    }
  }, [token]);

  const handleSetPassword = async () => {
    if (!token) {
      setError('Token inválido');
      return;
    }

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
      const response = await fetch(`${API_URL}/auth/set-password-with-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Erro ao criar senha');
        setLoading(false);
        return;
      }

      // Password created successfully - redirect to login
      router.replace({
        pathname: '/login',
        params: {
          message: 'Senha criada com sucesso! Faça login para continuar.',
        },
      });
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
      console.error('Set password error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (tokenValid === false) {
    return (
      <Screen style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Token inválido</Text>
          <Text style={styles.errorText}>
            O link de criação de senha é inválido ou expirou. Solicite um novo
            link.
          </Text>
          <TouchableOpacity
            style={styles.backLink}
            onPress={() => router.replace('/login')}
          >
            <Text style={styles.backLinkText}>← Voltar para login</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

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
            <Text style={styles.title}>Crie sua senha</Text>
            <Text style={styles.subtitle}>
              Digite uma senha segura para acessar sua conta
            </Text>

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
                autoFocus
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
                onPress={handleSetPassword}
                disabled={
                  loading || !password.trim() || !confirmPassword.trim()
                }
                fullWidth
              />
            </View>

            {/* Back link */}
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
    maxWidth: 400,
    alignSelf: 'center',
  },
  title: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#6B7280',
    marginBottom: 32,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    marginTop: 8,
  },
  buttonContainer: {
    marginTop: 8,
    marginBottom: 24,
  },
  backLink: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  backLinkText: {
    fontSize: 16,
    color: '#6366F1',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorTitle: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
    textAlign: 'center',
  },
});
