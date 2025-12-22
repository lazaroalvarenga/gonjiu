/**
 * Hook to monitor network status and show offline indicator
 */

import { useEffect, useState, ReactElement } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNetworkStatus } from '../utils/networkStatus';

export function useNetworkStatusIndicator() {
  const { isConnected } = useNetworkStatus();
  const [showOfflineBanner, setShowOfflineBanner] = useState(false);

  useEffect(() => {
    setShowOfflineBanner(!isConnected);
  }, [isConnected]);

  const OfflineBanner: ReactElement | null = showOfflineBanner ? (
    <View style={styles.offlineBanner}>
      <Text style={styles.offlineText}>⚠ Sem conexão com a internet</Text>
    </View>
  ) : null;

  return {
    isConnected,
    showOfflineBanner,
    OfflineBanner,
  };
}

const styles = StyleSheet.create({
  offlineBanner: {
    backgroundColor: '#EF4444',
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
