import { Stack } from 'expo-router';

export default function GuardianLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="select-student" />
      <Stack.Screen name="home" />
      <Stack.Screen name="invoices" />
      <Stack.Screen name="invoices/[id]" />
      <Stack.Screen name="classes" />
      <Stack.Screen name="classes/[id]" />
      <Stack.Screen name="progress" />
      <Stack.Screen name="check-ins" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="support" />
    </Stack>
  );
}
