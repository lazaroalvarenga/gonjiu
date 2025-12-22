import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../hooks/useAuth';

export default function RootLayout() {
  return (
    <AuthProvider>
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
          <Stack.Screen name="(student)" />
          <Stack.Screen name="(admin)" />
        </Stack>
      </>
    </AuthProvider>
  );
}
