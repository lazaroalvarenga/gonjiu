import React from 'react';
import { Stack, Text, Button, Header, Avatar } from '@gonjiu/ui';
import { StyleSheet, View, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';

export default function AdminDashboardScreen() {
  const { user, avatarUrl, signOut } = useAuth();
  const router = useRouter();

  return (
    <ScrollView style={{ flex: 1 }}>
      <Header
        title="Admin Dashboard"
        right={
          <TouchableOpacity
            onPress={() => router.push('/(admin)/profile/edit')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Avatar
              src={avatarUrl || undefined}
              name={user?.full_name || user?.email || ''}
            />
          </TouchableOpacity>
        }
      />
      <Stack gap={16} style={styles.content}>
        <Text variant="heading">Admin Dashboard</Text>
        <Text>Welcome, {user?.full_name || user?.email}!</Text>

        <View style={styles.dashboardContent}>
          <Text>Dashboard completo em breve...</Text>
        </View>

        <View style={styles.logoutContainer}>
          <Button
            title="Sair"
            onPress={signOut}
            variant="secondary"
            fullWidth
          />
        </View>
      </Stack>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  dashboardContent: {
    padding: 24,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  logoutContainer: {
    marginTop: 32,
  },
});
