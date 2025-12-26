import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { TimelineItem } from './TimelineItem';
import { TimelineEvent } from '@gonjiu/types';
import { EmptyState } from '@gonjiu/ui';
import { useRouter } from 'expo-router';

interface TimelineListProps {
  events: TimelineEvent[];
  loading?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

export function TimelineList({
  events,
  loading,
  onLoadMore,
  hasMore,
}: TimelineListProps) {
  const router = useRouter();

  const handleEventPress = (event: TimelineEvent) => {
    // Navigate to appropriate detail screen based on event type
    if (event.type === 'graduation') {
      // Navigate to progress screen (already shows graduation history)
      // Could also navigate to a specific graduation detail if we had one
      return;
    }
    if (event.type === 'check_in' && event.metadata.class_occurrence_id) {
      router.push(`/(student)/classes/${event.metadata.class_occurrence_id}`);
      return;
    }
    if (event.type === 'payment' && event.metadata.invoice_id) {
      router.push(`/(student)/invoices/${event.metadata.invoice_id}`);
      return;
    }
  };

  if (loading && events.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#111827" />
      </View>
    );
  }

  if (events.length === 0) {
    return (
      <EmptyState
        title="Nenhum evento registrado ainda"
        message="Seu histórico aparecerá aqui conforme você progride na academia."
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={events}
        renderItem={({ item }) => (
          <TimelineItem event={item} onPress={() => handleEventPress(item)} />
        )}
        keyExtractor={(item) => item.id}
        onEndReached={hasMore ? onLoadMore : undefined}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loading && events.length > 0 ? (
            <View style={styles.footer}>
              <ActivityIndicator size="small" color="#111827" />
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
});

