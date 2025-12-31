import { AbsentStudent, OverdueStudent } from '@/hooks/useReports';
import { Ionicons } from '@expo/vector-icons';
import {
  Avatar,
  Card,
  IconDanger,
  IconDollarCircle,
  Text,
  tokens,
  Touchable,
  View,
} from '@gonjiu/ui';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

interface AdminDashboardAlertsProps {
  overdueStudents: OverdueStudent[];
  absentStudents: AbsentStudent[];
}

export function AdminDashboardAlerts({
  overdueStudents,
  absentStudents,
}: AdminDashboardAlertsProps) {
  const router = useRouter();
  return (
    <ScrollView
      horizontal
      contentContainerStyle={styles.scrollView}
      showsHorizontalScrollIndicator={false}
    >
      {overdueStudents.length > 0 && (
        <Card
          padding="medium"
          style={styles.card}
          onPress={() =>
            router.push({
              pathname: '/(admin)/finance',
              params: { status: 'overdue' },
            })
          }
        >
          <View style={styles.header}>
            <View style={styles.badge}>
              <IconDollarCircle />
              <Text style={styles.badgeText}>Pagamentos pendentes</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.description}>
                Existem{' '}
                <Text style={styles.descriptionBold}>
                  {overdueStudents.length}{' '}
                  {overdueStudents.length === 1 ? 'aluno' : 'alunos'} com
                  débitos
                </Text>
                . Nós já enviamos a cobrança automática mas fique atento para
                não deixar este número crescer.
              </Text>
            </View>
          </View>
          <View style={styles.avatars}>
            {overdueStudents.map((student) => (
              <Avatar
                style={{ marginLeft: -8 }}
                key={student.id}
                size="small"
                src={student.avatar_url}
              />
            ))}
          </View>
        </Card>
      )}
      {absentStudents.length > 0 && (
        <Card padding="medium" style={styles.card}>
          <View style={styles.header}>
            <View
              style={{
                ...styles.badge,
                backgroundColor: tokens.colors.warningLight,
              }}
            >
              <IconDanger />
              <Text
                style={{ ...styles.badgeText, color: tokens.colors.warning }}
              >
                Precisa da sua atenção
              </Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.description}>
                Você tem{' '}
                <Text style={styles.descriptionBold}>
                  {absentStudents.length}{' '}
                  {absentStudents.length === 1 ? 'aluno' : 'alunos'} em risco
                </Text>
                , com mais de 14 dias sem participar de uma aula.
              </Text>
            </View>
          </View>
          <View style={styles.avatars}>
            {absentStudents.map((student) => (
              <Avatar
                style={{ marginLeft: -8 }}
                key={student.id}
                size="small"
                src={student.avatar_url}
              />
            ))}
          </View>
          <Touchable
            style={styles.button}
            onPress={() =>
              router.push('/(admin)/retention/absent-students' as any)
            }
          >
            <Text style={styles.buttonText}>Convidar para próxima aula</Text>
            <Ionicons
              name="arrow-forward"
              size={tokens.fontSizes.small}
              color={tokens.colors.link}
            />
          </Touchable>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    gap: 16,
    paddingHorizontal: 16,
  },
  card: {
    gap: 16,
    width: 300,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: tokens.colors.dangerLight,
    padding: 6,
    paddingRight: 12,
    borderRadius: 999,
  },
  badgeText: {
    color: tokens.colors.danger,
    fontWeight: '500',
    fontSize: tokens.fontSizes.body,
  },
  header: {
    gap: 10,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: tokens.fontSizes.body,
    fontWeight: '600',
    color: tokens.colors.text,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  buttonText: {
    fontSize: tokens.fontSizes.small,
    fontWeight: '500',
    color: tokens.colors.link,
  },
  description: {
    color: tokens.colors.textSecondary,
    fontSize: tokens.fontSizes.body,
  },
  descriptionBold: {
    fontWeight: '500',
    color: tokens.colors.text,
    fontSize: tokens.fontSizes.body,
  },
  avatars: {
    flexDirection: 'row',
    paddingLeft: 8,
  },
});
