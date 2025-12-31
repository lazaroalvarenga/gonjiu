import React, { useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Card, tokens, Text } from '@gonjiu/ui';
import { MetricBadge } from './MetricBadge';
import { StatusBreakdown } from './StatusBreakdown';
import { formatCurrencyFromReais, getMonthName } from '../src/utils/formatters';

interface FinancialWidgetProps {
  monthlyRevenue: number;
  previousMonthRevenue: number;
  paidRevenue: number;
  pendingRevenue: number;
  overdueRevenue: number;
  previousMonthPaidRevenue: number;
  previousMonthPendingRevenue: number;
  previousMonthOverdueRevenue: number;
  onPress?: () => void;
}

export function FinancialWidget({
  monthlyRevenue,
  previousMonthRevenue,
  paidRevenue,
  pendingRevenue,
  overdueRevenue,
  previousMonthPaidRevenue,
  previousMonthPendingRevenue,
  previousMonthOverdueRevenue,
  onPress,
}: FinancialWidgetProps) {
  // Calculate variations
  const calculations = useMemo(() => {
    // Check if we have previous month data (revenue > 0 or any status revenue > 0)
    const hasPreviousMonth =
      previousMonthRevenue > 0 ||
      previousMonthPaidRevenue > 0 ||
      previousMonthPendingRevenue > 0 ||
      previousMonthOverdueRevenue > 0;

    // Revenue variation
    const revenueVariation = hasPreviousMonth
      ? ((monthlyRevenue - previousMonthRevenue) / previousMonthRevenue) * 100
      : 0;
    const revenueDifference = monthlyRevenue - previousMonthRevenue;
    const revenueIsPositive = revenueVariation > 0;

    // Paid variation
    const paidVariation =
      previousMonthPaidRevenue > 0
        ? ((paidRevenue - previousMonthPaidRevenue) /
            previousMonthPaidRevenue) *
          100
        : paidRevenue > 0
          ? 100 // 100% increase if went from 0 to something
          : 0;
    const paidIsPositive = paidVariation >= 0;

    // Pending variation
    const pendingVariation =
      previousMonthPendingRevenue > 0
        ? ((pendingRevenue - previousMonthPendingRevenue) /
            previousMonthPendingRevenue) *
          100
        : pendingRevenue > 0
          ? 100
          : 0;
    const pendingIsPositive = pendingVariation <= 0; // Negative is good for pending

    // Overdue variation
    const overdueVariation =
      previousMonthOverdueRevenue > 0
        ? ((overdueRevenue - previousMonthOverdueRevenue) /
            previousMonthOverdueRevenue) *
          100
        : overdueRevenue > 0
          ? 100
          : 0;
    const overdueIsPositive = overdueVariation <= 0; // Negative is good for overdue

    return {
      hasPreviousMonth,
      revenueVariation,
      revenueDifference,
      revenueIsPositive,
      paidVariation,
      paidIsPositive,
      pendingVariation,
      pendingIsPositive,
      overdueVariation,
      overdueIsPositive,
    };
  }, [
    monthlyRevenue,
    previousMonthRevenue,
    paidRevenue,
    pendingRevenue,
    overdueRevenue,
    previousMonthPaidRevenue,
    previousMonthPendingRevenue,
    previousMonthOverdueRevenue,
  ]);

  const getVariationText = () => {
    if (!calculations.hasPreviousMonth) {
      return 'Primeiro mês de operação';
    }

    const { revenueVariation, revenueIsPositive } = calculations;
    const absVariation = Math.abs(revenueVariation);

    if (revenueIsPositive && revenueVariation > 0) {
      return `Seu faturamento estimado aumentou ${absVariation.toFixed(0)}% comparado ao mês anterior`;
    } else if (revenueVariation < 0) {
      return `Seu faturamento estimado reduziu ${absVariation.toFixed(0)}% comparado ao mês anterior`;
    } else {
      return 'Seu faturamento estimado mantém o mesmo valor comparado ao mês anterior';
    }
  };

  const breakdownItems = [
    {
      label: 'Pagas',
      value: paidRevenue,
      variation: calculations.paidVariation,
      isPositive: calculations.paidIsPositive,
    },
    {
      label: 'Pendentes',
      value: pendingRevenue,
      variation: calculations.pendingVariation,
      isPositive: calculations.pendingIsPositive,
    },
    {
      label: 'Vencidas',
      value: overdueRevenue,
      variation: calculations.overdueVariation,
      isPositive: calculations.overdueIsPositive,
    },
  ];

  const content = (
    <Card padding="large" style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Total estimado para {getMonthName()}</Text>
        <Text variant="super" style={styles.mainValue}>
          {formatCurrencyFromReais(monthlyRevenue)}
        </Text>
        {calculations.hasPreviousMonth && (
          <MetricBadge
            value={calculations.revenueVariation}
            isPositive={calculations.revenueIsPositive}
            showIcon={true}
          />
        )}
      </View>

      {/* Variation Text */}
      {calculations.hasPreviousMonth && (
        <Text style={styles.variationText}>{getVariationText()}</Text>
      )}

      {/* Breakdown */}
      <StatusBreakdown items={breakdownItems} />
      {onPress && (
        <Feather
          name="arrow-up-right"
          size={24}
          style={styles.actionIcon}
          color={'#E8E8E8'}
        />
      )}
    </Card>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
  },
  actionIcon: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  header: {},
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFEFE0',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
  title: {
    fontSize: tokens.fontSizes.small,
    color: tokens.colors.textSecondary,
  },
  mainValue: {},
  variationText: {
    fontSize: 14,
    color: tokens.colors.textSecondary,
    marginBottom: 8,
  },
  actionLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
    alignSelf: 'flex-start',
  },
  actionLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: tokens.colors.link,
  },
});
