import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { Text } from './Text';
// Role type - defined locally to avoid dependency on @gonjiu/types
export type Role = 'student' | 'guardian' | 'admin' | 'professor';

// Ionicons - optional dependency, will be loaded dynamically
let Ionicons: any = null;
try {
  Ionicons = require('@expo/vector-icons').Ionicons;
} catch {
  // Ionicons not available, will handle in component
}

export interface NavigationItem {
  /**
   * Unique identifier for the navigation item
   */
  id: string;
  /**
   * Label text to display
   */
  label: string;
  /**
   * Icon name (from Ionicons)
   */
  icon: string;
  /**
   * Route path to navigate to
   */
  route: string;
  /**
   * Optional badge count (e.g., notifications, pending items)
   */
  badge?: number;
}

export interface NavigationProps {
  /**
   * User role - determines which navigation items to show
   * If provided, items will be auto-generated based on role
   */
  role?: Role;
  /**
   * Custom navigation items array
   * If provided, role will be ignored
   */
  items?: NavigationItem[];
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
const getDefaultItemsByRole = (role: Role): NavigationItem[] => {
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
          id: 'students',
          label: 'Alunos',
          icon: 'people-outline',
          route: '/(admin)/students',
        },
        {
          id: 'classes',
          label: 'Aulas',
          icon: 'calendar-outline',
          route: '/(admin)/classes',
        },
        {
          id: 'finance',
          label: 'Financeiro',
          icon: 'cash-outline',
          route: '/(admin)/finance',
        },
        {
          id: 'invoices',
          label: 'Faturas',
          icon: 'receipt-outline',
          route: '/(admin)/invoices',
        },
        {
          id: 'instructors',
          label: 'Instrutores',
          icon: 'person-outline',
          route: '/(admin)/instructors',
        },
        {
          id: 'settings',
          label: 'Configurações',
          icon: 'settings-outline',
          route: '/(admin)/settings',
        },
        {
          id: 'logout',
          label: 'Sair',
          icon: 'log-out-outline',
          route: '/logout',
        },
      ];

    default:
      return [];
  }
};

export function Navigation({
  role,
  items,
  onItemPress,
  style,
}: NavigationProps) {
  // Determine which items to use
  const navigationItems: NavigationItem[] = items
    ? items
    : role
      ? getDefaultItemsByRole(role)
      : [];

  if (navigationItems.length === 0) {
    return null;
  }

  const handlePress = (item: NavigationItem) => {
    if (onItemPress) {
      onItemPress(item.route);
    }
  };

  return (
    <View style={[styles.container, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {navigationItems.map((item) => (
          <NavigationButton
            key={item.id}
            item={item}
            onPress={() => handlePress(item)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

interface NavigationButtonProps {
  item: NavigationItem;
  onPress: () => void;
}

function NavigationButton({ item, onPress }: NavigationButtonProps) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <View style={styles.iconContainer}>
        <Ionicons
          name={item.icon as keyof typeof Ionicons.glyphMap}
          size={20}
          color="#111827"
        />
        {item.badge !== undefined && item.badge > 0 && (
          <View style={styles.badge}>
            <Text variant="caption" style={styles.badgeText}>
              {item.badge > 99 ? '99+' : item.badge}
            </Text>
          </View>
        )}
      </View>
      <Text variant="body" style={styles.label}>
        {item.label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  button: {
    borderWidth: 1,
    borderColor: '#E8E8E8',
    backgroundColor: '#E8E8E8',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    position: 'relative',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    color: '#000000',
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  iconPlaceholder: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
  },
});
