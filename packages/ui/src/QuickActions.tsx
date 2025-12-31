import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  ImageSourcePropType,
  Image,
} from 'react-native';
import { Text } from './Text';
import { tokens } from './tokens';
import { Container } from './Container';
import { Card } from './Card';
import InviteIcon from '../assets/invite-user-illustration.png';
import CreateClassIcon from '../assets/create-class-illustration.png';
import ReportsIcon from '../assets/reports-illustration.png';
import SettingsIcon from '../assets/company-settings-illustration.png';

export type Role = 'student' | 'guardian' | 'admin' | 'professor';

export interface QuickActionsItem {
  /**
   * Unique identifier for the navigation item
   */
  id: string;
  /**
   * Label text to display
   */
  label: string;
  /**
   * Icon name (from Ionicons) or image source
   */
  icon: string | ImageSourcePropType;
  /**
   * Route path to navigate to
   */
  route: string;
  /**
   * Optional badge count (e.g., notifications, pending items)
   */
  badge?: number;
}

export interface QuickActionsProps {
  /**
   * User role - determines which navigation items to show
   * If provided, items will be auto-generated based on role
   */
  role?: Role;
  /**
   * Callback when an item is pressed
   * Receives the route path
   */
  onItemPress?: (route: string) => void;
  /**
   * Custom style for the container
   */
  style?: ViewStyle;
}

// Default navigation items by role
const getDefaultItemsByRole = (role: Role): QuickActionsItem[] => {
  switch (role) {
    case 'student':
      return [
        {
          id: 'classes',
          label: 'Aulas',
          icon: 'calendar-outline',
          route: '/(student)/classes',
        },
        {
          id: 'progress',
          label: 'Progresso',
          icon: 'trophy-outline',
          route: '/(student)/progress',
        },
        {
          id: 'invoices',
          label: 'Faturas',
          icon: 'receipt-outline',
          route: '/(student)/invoices',
        },
        {
          id: 'check-ins',
          label: 'Presenças',
          icon: 'checkmark-circle-outline',
          route: '/(student)/check-ins',
        },
        {
          id: 'profile',
          label: 'Perfil',
          icon: 'person-outline',
          route: '/(student)/profile',
        },
        {
          id: 'support',
          label: 'Suporte',
          icon: 'help-circle-outline',
          route: '/(student)/support',
        },
        {
          id: 'logout',
          label: 'Sair',
          icon: 'log-out-outline',
          route: '/logout',
        },
      ];

    case 'guardian':
      return [
        {
          id: 'progress',
          label: 'Progresso',
          icon: 'trophy-outline',
          route: '/(guardian)/progress',
        },
        {
          id: 'check-ins',
          label: 'Presenças',
          icon: 'checkmark-circle-outline',
          route: '/(guardian)/check-ins',
        },
        {
          id: 'invoices',
          label: 'Faturas',
          icon: 'receipt-outline',
          route: '/(guardian)/invoices',
        },
        {
          id: 'profile',
          label: 'Perfil',
          icon: 'person-outline',
          route: '/(guardian)/profile',
        },
        {
          id: 'support',
          label: 'Suporte',
          icon: 'help-circle-outline',
          route: '/(guardian)/support',
        },
        {
          id: 'logout',
          label: 'Sair',
          icon: 'log-out-outline',
          route: '/logout',
        },
      ];

    case 'professor':
      return [
        {
          id: 'classes',
          label: 'Aulas',
          icon: 'calendar-outline',
          route: '/(professor)/classes',
        },
        {
          id: 'classes-today',
          label: 'Hoje',
          icon: 'today-outline',
          route: '/(professor)/classes/today',
        },
        {
          id: 'students',
          label: 'Alunos',
          icon: 'people-outline',
          route: '/(professor)/students',
        },
        {
          id: 'support',
          label: 'Suporte',
          icon: 'help-circle-outline',
          route: '/(professor)/support',
        },
        {
          id: 'logout',
          label: 'Sair',
          icon: 'log-out-outline',
          route: '/logout',
        },
      ];

    case 'admin':
      return [
        {
          id: 'invite-student',
          label: 'Convidar aluno',
          icon: InviteIcon,
          route: '/(admin)/students/invite',
        },
        {
          id: 'classes',
          label: 'Nova aula',
          icon: CreateClassIcon,
          route: '/(admin)/classes/new',
        },
        {
          id: 'reports',
          label: 'Ver relatórios',
          icon: ReportsIcon,
          route: '/(admin)/finance',
        },
        {
          id: 'settings',
          label: 'Configurações',
          icon: SettingsIcon,
          route: '/(admin)/settings',
        },
      ];

    default:
      return [];
  }
};

export function QuickActions({ role, onItemPress, style }: QuickActionsProps) {
  // Determine which items to use
  const navigationItems: QuickActionsItem[] = role
    ? getDefaultItemsByRole(role)
    : [];

  if (navigationItems.length === 0) {
    return null;
  }

  const handlePress = (item: QuickActionsItem) => {
    if (onItemPress) {
      onItemPress(item.route);
    }
  };

  return (
    <Container style={[{ gap: 16, marginVertical: 12, ...style }]}>
      <Text
        style={{
          fontSize: 14,
          color: tokens.colors.textSecondary,
        }}
      >
        Ações rápidas
      </Text>
      <View style={styles.itemsContainer}>
        {navigationItems.map((item) => (
          <View key={item.id} style={styles.itemWrapper}>
            <QuickActionsButton item={item} onPress={() => handlePress(item)} />
          </View>
        ))}
      </View>
    </Container>
  );
}

interface QuickActionsButtonProps {
  item: QuickActionsItem;
  onPress: () => void;
}

function QuickActionsButton({ item, onPress }: QuickActionsButtonProps) {
  const isImage = typeof item.icon !== 'string';

  return (
    <Card
      onPress={onPress}
      style={{
        backgroundColor: '#E8E8E8',
        borderColor: '#E8E8E8',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        overflow: 'hidden',
        borderRadius: 12,
        padding: 8,
      }}
    >
      {isImage ? (
        <View style={styles.imageContainer}>
          <Image
            source={item.icon as ImageSourcePropType}
            style={styles.image}
            resizeMode="contain"
          />
        </View>
      ) : (
        <View style={styles.iconContainer} />
      )}
      <Text
        style={{
          fontSize: tokens.fontSizes.medium,
          paddingHorizontal: 8,
          paddingVertical: 8,
        }}
      >
        {item.label}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  itemsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  itemWrapper: {
    flex: 1,
    minWidth: '47%',
    maxWidth: '47%',
  },
  iconContainer: {
    position: 'relative',
  },
  imageContainer: {
    top: 0,
    left: 0,
    width: 72,
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
