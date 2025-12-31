import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AuthProvider } from '../hooks/useAuth';
import { StudentProvider } from '../contexts/StudentContext';
import { useNotifications } from '../hooks/useNotifications';

function NotificationInitializer() {
  useNotifications(); // Initialize notifications
  return null;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StudentProvider>
        <NotificationInitializer />
        <>
          <StatusBar style="auto" />
          <Stack
            screenOptions={{
              headerShown: false,
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="login" />
            <Stack.Screen name="login-otp" />
            <Stack.Screen name="user-not-found" />
            <Stack.Screen name="pending-approval" />
            <Stack.Screen name="invite/[code]" />
            <Stack.Screen name="(student)" />
            <Stack.Screen name="(admin)" />
            <Stack.Screen name="(professor)" />
            <Stack.Screen name="(guardian)" />
          </Stack>
        </>
      </StudentProvider>
    </AuthProvider>
  );
}
