import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { MetricBadge } from './MetricBadge';
import { tokens } from '@gonjiu/ui';

interface StatusItem {
  label: string;
  value: number; // Em reais
  variation: number; // Variação percentual
  isPositive?: boolean;
}

interface StatusBreakdownProps {
  items: StatusItem[];
}

export function StatusBreakdown({ items }: StatusBreakdownProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <View style={styles.container}>
      {items.map((item, index) => (
        <View key={index} style={styles.item}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.value}>{formatCurrency(item.value)}</Text>
          <MetricBadge
            value={item.variation}
            isPositive={item.isPositive}
            showIcon={true}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 24,
    flex: 1,
  },
  item: {
    flex: 1,
    alignItems: 'flex-start',
  },
  label: {
    fontSize: tokens.fontSizes.small,
    color: tokens.colors.textSecondary,
  },
  value: {
    fontSize: 18,
    lineHeight: 24,
    color: tokens.colors.text,
    fontWeight: '600',
  },
});
