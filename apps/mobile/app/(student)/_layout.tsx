import { Stack } from 'expo-router';

export default function StudentLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        title: 'Student',
      }}
    >
      <Stack.Screen name="home" />
    </Stack>
  );
}

