import { Screen, Stack, Text } from '@gonjiu/ui';
import { StyleSheet } from 'react-native';

export default function AdminDashboardScreen() {
  return (
    <Screen style={styles.container}>
      <Stack gap={16} style={styles.content}>
        <Text variant="heading">Admin Dashboard</Text>
        <Text>Welcome, admin!</Text>
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
  },
  content: {
    flex: 1,
  },
});

