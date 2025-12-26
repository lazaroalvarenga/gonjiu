import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// TODO: Re-enable when types package is rebuilt
// import { TimelineEvent } from '@gonjiu/types';
type TimelineEvent = any; // Temporary until types package is rebuilt

interface TimelineItemProps {
  event: TimelineEvent;
  onPress?: () => void;
}

const getIconName = (icon: string): keyof typeof Ionicons.glyphMap => {
  switch (icon) {
    case 'trophy':
      return 'trophy';
    case 'checkmark-circle':
      return 'checkmark-circle';
    case 'alert-circle':
      return 'alert-circle';
    default:
      return 'ellipse';
  }
};

const getIconColor = (type: string, status?: string): string => {
  if (type === 'graduation') return '#F59E0B'; // amber
  if (type === 'check_in') return '#10B981'; // green
  if (type === 'payment') {
    return status === 'paid' ? '#10B981' : '#EF4444'; // green or red
  }
  return '#6B7280'; // gray
};

export function TimelineItem({ event, onPress }: TimelineItemProps) {
  const iconName = getIconName(event.icon);
  const iconColor = getIconColor(event.type, event.metadata.status);

  const content = (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name={iconName} size={20} color={iconColor} />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{event.title}</Text>
        {event.instructor_note && (
          <Text style={styles.note}>{event.instructor_note}</Text>
        )}
        <Text style={styles.date}>
          {event.relativeDate ||
            new Date(event.date).toLocaleDateString('pt-BR')}
        </Text>
      </View>
    </View>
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
  container: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  iconContainer: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 2,
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  note: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
    fontStyle: 'italic',
  },
  date: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});
