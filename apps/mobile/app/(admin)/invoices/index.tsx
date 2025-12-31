import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Screen, LoadingBar } from '@gonjiu/ui';

/**
 * Redirect to unified finance screen
 * This route is kept for backward compatibility
 */
export default function AdminInvoicesListScreen() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to unified finance screen
    router.replace('/(admin)/finance');
  }, [router]);
  return (
    <Screen style={styles.container}>
      <LoadingBar visible={true} />
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#111827" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
