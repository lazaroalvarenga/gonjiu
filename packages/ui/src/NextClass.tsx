import { StyleSheet } from 'react-native';
import { Card } from './Card';
import { Text } from './Text';
import { View } from './View';
import { tokens } from './tokens';
import { DayCard } from './DayCard';
import { Feather } from '@expo/vector-icons';

// Helper functions - defined locally to avoid external dependencies
function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':');
  return `${hours}:${minutes}`;
}

function isToday(date: Date): boolean {
  const today = new Date();
  // Normalize dates to midnight for accurate comparison
  const todayNormalized = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const dateNormalized = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  return todayNormalized.getTime() === dateNormalized.getTime();
}

function isTomorrow(date: Date): boolean {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  // Normalize dates to midnight for accurate comparison
  const tomorrowNormalized = new Date(
    tomorrow.getFullYear(),
    tomorrow.getMonth(),
    tomorrow.getDate()
  );
  const dateNormalized = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  return tomorrowNormalized.getTime() === dateNormalized.getTime();
}

function getRelativeTimeLabel(
  occurrenceDate: string,
  startTime: string,
  endTime: string
): string {
  const now = new Date();
  const [startHours, startMinutes] = startTime.split(':');
  const [endHours, endMinutes] = endTime.split(':');
  const formattedTime = formatTime(startTime);

  // Parse date string (format: YYYY-MM-DD)
  const dateParts = occurrenceDate.split('-');
  const classStart = new Date(
    parseInt(dateParts[0], 10),
    parseInt(dateParts[1], 10) - 1, // Month is 0-indexed
    parseInt(dateParts[2], 10),
    parseInt(startHours, 10),
    parseInt(startMinutes, 10),
    0,
    0
  );

  const classEnd = new Date(
    parseInt(dateParts[0], 10),
    parseInt(dateParts[1], 10) - 1,
    parseInt(dateParts[2], 10),
    parseInt(endHours, 10),
    parseInt(endMinutes, 10),
    0,
    0
  );

  // Se a aula já começou mas ainda não terminou
  if (now >= classStart && now <= classEnd) {
    return 'Acontecendo agora';
  }

  // Se a aula já passou
  if (now > classEnd) {
    return 'Próxima aula';
  }

  // Verificar se é hoje primeiro (independente do horário)
  if (isToday(classStart)) {
    // Calcular diferença em minutos para aulas de hoje
    const diffMs = classStart.getTime() - now.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    // Se começa em menos de 4 horas (240 minutos)
    if (diffMinutes < 240 && diffMinutes > 0) {
      if (diffMinutes < 60) {
        return `Começa em ${diffMinutes} ${diffMinutes === 1 ? 'minuto' : 'minutos'}, às ${formattedTime}`;
      }
      const hours = Math.floor(diffMinutes / 60);
      const minutes = diffMinutes % 60;
      if (minutes === 0) {
        return `Começa em ${hours} ${hours === 1 ? 'hora' : 'horas'}, às ${formattedTime}`;
      }
      return `Começa em ${hours}h${minutes}min, às ${formattedTime}`;
    }

    // Se for hoje mas em mais de 4 horas
    return `Hoje, às ${formattedTime}`;
  }

  // Verificar se é amanhã
  if (isTomorrow(classStart)) {
    return `Amanhã, às ${formattedTime}`;
  }

  // Padrão - formatar data completa
  const date = new Date(classStart);
  const dateStr = date.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
  });
  return `${dateStr}, às ${formattedTime}`;
}

// ClassOccurrence type - defined locally to avoid dependency on @gonjiu/types
export interface NextClassOccurrence {
  id: string;
  class_id: string;
  occurrence_date: string;
  start_time: string;
  end_time: string;
  created_at: string;
  check_ins_count?: number;
  classes?: {
    id: string;
    name: string;
    description?: string;
  };
}

interface NextClassProps {
  class: NextClassOccurrence | null;
  onPress?: () => void;
}

export function NextClass({ class: nextClass, onPress }: NextClassProps) {
  if (!nextClass) {
    return null;
  }

  return (
    <Card
      onPress={onPress}
      style={{
        flexDirection: 'row',
        gap: 12,
        marginTop: 12,
        alignItems: 'center',
      }}
    >
      <DayCard day={new Date(nextClass.occurrence_date)} />
      <View>
        <Text style={styles.nextClassLabel}>
          {getRelativeTimeLabel(
            nextClass.occurrence_date,
            nextClass.start_time,
            nextClass.end_time
          )}
        </Text>
        <Text style={styles.nextClassName}>
          {nextClass.classes?.name || 'Aula'}
        </Text>
        {nextClass.check_ins_count !== undefined && (
          <Text style={styles.checkInsCountText}>
            {nextClass.check_ins_count > 0 && `${nextClass.check_ins_count} `}
            {nextClass.check_ins_count === 0
              ? 'Nenhum aluno confirmado'
              : nextClass.check_ins_count === 1
                ? 'aluno confirmado'
                : 'alunos confirmados'}
          </Text>
        )}
      </View>
      <Feather
        name="arrow-up-right"
        size={24}
        style={styles.actionIcon}
        color={'#E8E8E8'}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  nextClassLabel: {
    fontSize: tokens.fontSizes.small,
    textTransform: 'uppercase',
    letterSpacing: 0.25,
    fontWeight: '600',
    color: tokens.colors.linkLight,
  },
  nextClassName: {
    fontSize: tokens.fontSizes.large,
    color: tokens.colors.text,
  },
  checkInsCountText: {
    fontSize: tokens.fontSizes.small,
    color: tokens.colors.textSecondary,
  },
  actionIcon: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
});
