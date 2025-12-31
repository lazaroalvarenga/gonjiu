import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../hooks/useAuth';
import { Screen } from '@gonjiu/ui';

/**
 * Index route - serves as middleware/orchestrator
 *
 * This component decides where to redirect the user based on authentication state:
 * - If loading: show loading screen
 * - If not authenticated: redirect to /login
 * - If authenticated as admin: redirect to /(admin)/dashboard
 * - If authenticated as student: redirect to /(student)/home
 * - If authenticated as guardian: redirect to /(student)/home (same as student for now)
 */
export default function Index() {
  const { user, loading, isAuthenticated } = useAuth();

  // Show loading screen while checking authentication
  if (loading) {
    return (
      <Screen style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
        </View>
      </Screen>
    );
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated || !user) {
    return <Redirect href="/login" />;
  }

  // If user has pending status AND is not admin/professor, redirect to pending approval screen
  // Admins and professors don't need approval
  if (
    (user as any).status === 'pending' &&
    user.role !== 'admin' &&
    user.role !== 'professor'
  ) {
    return <Redirect href="/pending-approval" />;
  }

  // If authenticated, redirect based on role
  switch (user.role) {
    case 'admin':
      return <Redirect href="/(admin)/dashboard" />;
    case 'professor':
      return <Redirect href="/(professor)/dashboard" />;
    case 'student':
      return <Redirect href="/(student)/home" />;
    case 'guardian':
      // Guardians first select which student to view
      return <Redirect href="/(guardian)/select-student" />;
    default:
      // Fallback to login if role is unknown
      return <Redirect href="/login" />;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
