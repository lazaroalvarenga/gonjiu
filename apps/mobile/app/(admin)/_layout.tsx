import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="profile/edit" />
      <Stack.Screen name="students" />
      <Stack.Screen name="students/invite" />
      <Stack.Screen name="students/pending" />
      <Stack.Screen name="students/new" />
      <Stack.Screen name="students/[id]" />
      <Stack.Screen name="students/[id]/edit" />
      <Stack.Screen name="classes" />
      <Stack.Screen name="classes/new" />
      <Stack.Screen name="classes/[id]" />
      <Stack.Screen name="class-occurrences/[id]" />
      <Stack.Screen name="finance" />
      <Stack.Screen name="invoices" />
      <Stack.Screen name="invoices/[id]" />
      <Stack.Screen name="products" />
      <Stack.Screen name="products/new" />
      <Stack.Screen name="products/[id]" />
      <Stack.Screen name="subscriptions" />
      <Stack.Screen name="subscriptions/new" />
      <Stack.Screen name="subscriptions/[id]" />
      <Stack.Screen name="instructors" />
      <Stack.Screen name="instructors/new" />
      <Stack.Screen name="instructors/[id]" />
      <Stack.Screen name="retention/absent-students" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}
