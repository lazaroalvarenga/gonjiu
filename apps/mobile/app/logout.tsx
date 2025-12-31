import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, Text } from '@gonjiu/ui';
import { useAuth } from '../hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';

export default function LogoutScreen() {
  const router = useRouter();
  const { signOut, user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await signOut();
    } catch (error) {
      console.error('Error during logout:', error);
      // signOut already handles errors, but we reset loading state
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      // Redirect to appropriate dashboard based on role
      if (user?.role === 'admin') {
        router.replace('/(admin)/dashboard');
      } else if (user?.role === 'professor') {
        router.replace('/(professor)/dashboard');
      } else {
        router.replace('/(student)/home');
      }
    }
  };

  return (
    <Screen style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Ionicons name="log-out-outline" size={64} color="#EF4444" />
          </View>

          {/* Title */}
          <Text style={styles.title}>Sair da conta?</Text>

          {/* Description */}
          <Text style={styles.description}>
            Tem certeza que deseja sair? Você precisará fazer login novamente
            para acessar sua conta.
          </Text>

          {/* Buttons */}
          <View style={styles.buttonsContainer}>
            <Button
              title="Cancelar"
              onPress={handleCancel}
              kind="secondary"
              disabled={loading}
              fullWidth
            />
            <Button
              title={loading ? 'Saindo...' : 'Sim, sair'}
              onPress={handleLogout}
              kind="primary"
              disabled={loading}
              fullWidth
              style={{ backgroundColor: '#EF4444' }}
            />
          </View>

          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#6366F1" />
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#6B7280',
    marginBottom: 32,
    textAlign: 'center',
  },
  buttonsContainer: {
    width: '100%',
    gap: 12,
  },
  loadingContainer: {
    marginTop: 16,
  },
});
