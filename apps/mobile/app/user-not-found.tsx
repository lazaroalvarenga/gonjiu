import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button } from '@gonjiu/ui';

export default function UserNotFoundScreen() {
  const router = useRouter();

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
            <Text style={styles.title}>Você precisa estar cadastrado</Text>

            {/* Description */}
            <Text style={styles.description}>
              Não encontramos uma conta o seu e-mail. Para continuar você
              precisa estar cadastrado e ativo em uma escola.
            </Text>

            {/* Actions */}
            <View style={styles.actionsContainer}>
              <Button
                title="Tentar outro e-mail"
                onPress={() => router.replace('/login')}
                fullWidth
                variant="secondary"
                style={styles.tryAgainButton}
              />
            </View>

            {/* Back button */}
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
    alignItems: 'center',
  },
  icon: {
    fontSize: 64,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    lineHeight: 40,
    color: '#000000',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#5E5E5E',
    marginBottom: 32,
    textAlign: 'center',
  },
  actionsContainer: {
    width: '100%',
    marginBottom: 24,
  },
  tryAgainButton: {
    marginBottom: 16,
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
});
