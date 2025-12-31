import { Text } from './Text';
import { tokens } from './tokens';
import { View } from './View';

export function DayCard({ day }: { day: Date }) {
  const dayOfMonth = day.getDate();
  const month = day
    .toLocaleDateString('pt-BR', {
      month: 'short',
    })
    .slice(0, 3)
    .toUpperCase();

  return (
    <View
      style={{
        height: 56,
        width: 56,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: tokens.colors.backgroundSecondary,
      }}
    >
      <Text
        style={{
          fontSize: tokens.fontSizes.large,
          fontWeight: '600',
          color: tokens.colors.textSecondary,
        }}
      >
        {dayOfMonth}
      </Text>
      <Text
        style={{
          fontSize: tokens.fontSizes.medium,
          color: tokens.colors.textSecondary,
        }}
      >
        {month}
      </Text>
    </View>
  );
}
