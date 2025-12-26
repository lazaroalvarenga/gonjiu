import { Stack } from 'expo-router';

export default function ProfessorLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="classes" />
      <Stack.Screen name="classes/today" />
      <Stack.Screen name="classes/[id]" />
      <Stack.Screen name="classes/[id]/students" />
      <Stack.Screen name="classes/[id]/students/[studentId]/validate" />
      <Stack.Screen name="students" />
      <Stack.Screen name="students/new" />
      <Stack.Screen name="students/[id]" />
      <Stack.Screen name="students/[id]/progress" />
      <Stack.Screen name="students/[id]/history" />
      <Stack.Screen name="check-ins" />
      <Stack.Screen name="reports" />
      <Stack.Screen name="profile/edit" />
      <Stack.Screen name="support" />
    </Stack>
  );
}
