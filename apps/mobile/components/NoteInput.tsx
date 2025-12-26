import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';

interface NoteInputProps {
  value: string;
  onChange: (text: string) => void;
  maxLength?: number;
  placeholder?: string;
}

export function NoteInput({
  value,
  onChange,
  maxLength = 140,
  placeholder = 'Observação opcional (máx. 140 caracteres)',
}: NoteInputProps) {
  const remaining = maxLength - value.length;
  const isNearLimit = remaining <= 20;

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        maxLength={maxLength}
        multiline
        numberOfLines={3}
        textAlignVertical="top"
      />
      <View style={styles.counterContainer}>
        <Text style={[styles.counter, isNearLimit && styles.counterWarning]}>
          {remaining}/{maxLength}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#111827',
    minHeight: 80,
    fontFamily: 'DM Sans',
  },
  counterContainer: {
    alignItems: 'flex-end',
    marginTop: 4,
  },
  counter: {
    fontSize: 12,
    color: '#6B7280',
  },
  counterWarning: {
    color: '#EF4444',
  },
});

