import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '@gonjiu/ui';

interface MetricBadgeProps {
  value: number; // Variação percentual (ex: 43 para +43%)
  isPositive?: boolean; // Se true, mostra verde; se false, vermelho; se undefined, cinza
  showIcon?: boolean;
}

export function MetricBadge({
  value,
  isPositive,
  showIcon = true,
}: MetricBadgeProps) {
  // Determinar cor e ícone baseado no valor
  const isPositiveValue = isPositive !== undefined ? isPositive : value > 0;
  const isNeutral = value === 0;

  const color = isNeutral
    ? tokens.colors.textSecondary
    : isPositiveValue
      ? tokens.colors.success
      : tokens.colors.danger;

  const backgroundColor = isNeutral
    ? tokens.colors.backgroundSecondary
    : isPositiveValue
      ? tokens.colors.successLight
      : tokens.colors.dangerLight;

  const iconName = isNeutral
    ? 'remove'
    : isPositiveValue
      ? 'trending-up'
      : 'trending-down';

  const formattedValue = isNeutral
    ? '0%'
    : isPositiveValue
      ? `+${Math.abs(value).toFixed(0)}%`
      : `${value.toFixed(0)}%`;

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      {showIcon && (
        <Ionicons name={iconName} size={14} color={color} style={styles.icon} />
      )}
      <Text style={[styles.text, { color }]}>{formattedValue}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  icon: {
    marginRight: 2,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
